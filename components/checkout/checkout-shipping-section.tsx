"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { CalendarClock, Info, Loader2, Truck } from "lucide-react";

import {
  applyShippingMethodAction,
  getShippingMethodsAction,
} from "@/app/actions/checkout";
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect";
import type { CartViewModel } from "@/lib/cart/types";
import type { PaymentMethodOption, ShippingMethodOption } from "@/lib/checkout/map-checkout-data";

type CheckoutShippingSectionProps = {
  addressId: string | number;
  regionId?: string | number;
  disabled?: boolean;
  onApplied: (result: {
    cart: CartViewModel;
    paymentMethods: PaymentMethodOption[];
  }) => void;
};

export function CheckoutShippingSection({
  addressId,
  regionId,
  disabled,
  onApplied,
}: CheckoutShippingSectionProps) {
  const [methods, setMethods] = useState<ShippingMethodOption[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [loadingMethods, startLoad] = useTransition();
  const [applying, startApply] = useTransition();
  const handleAuthRedirect = useAuthActionRedirect();

  const loadMethods = useCallback(() => {
    if (!regionId || disabled) {
      setMethods([]);
      return;
    }
    setLoadError(null);
    startLoad(async () => {
      const result = await getShippingMethodsAction(regionId);
      if (handleAuthRedirect(result)) return;
      if (result.ok) {
        setMethods(result.methods);
        setSelectedCode(null);
        return;
      }
      setLoadError(result.code);
      setMethods([]);
    });
  }, [regionId, disabled]);

  useEffect(() => {
    loadMethods();
  }, [loadMethods]);

  const handleSelect = (method: ShippingMethodOption) => {
    if (!method.enabled || applying) return;
    setSelectedCode(method.code);
    setApplyError(null);

    startApply(async () => {
      const result = await applyShippingMethodAction({
        addressId,
        shippingMethodCode: method.code,
      });
      if (handleAuthRedirect(result)) return;
      if (result.ok) {
        onApplied({ cart: result.cart, paymentMethods: result.paymentMethods });
        return;
      }
      setApplyError(result.message ?? result.code);
      setSelectedCode(null);
    });
  };

  const selected = methods.find((m) => m.code === selectedCode);

  // Store pickup (amstorepickup) is filtered server-side until wired — see lib/checkout/store-pickup.ts
  return (
    <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
          2
        </div>
        <h2 className="text-base font-bold text-foreground">Delivery</h2>
      </div>

      {!regionId ? (
        <p className="text-sm text-muted-foreground">Select a delivery address to see shipping options.</p>
      ) : loadingMethods ? (
        <div className="flex items-center gap-2 py-2">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Loading delivery options…</span>
        </div>
      ) : loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : methods.length === 0 ? (
        <p className="text-sm text-muted-foreground">No delivery options for this address.</p>
      ) : (
        <div className="space-y-2.5">
          {methods.map((method) => {
            const isSelected = selectedCode === method.code;
            const Icon = Truck;
            return (
              <button
                key={method.code}
                type="button"
                disabled={!method.enabled || applying}
                onClick={() => handleSelect(method)}
                className={`w-full text-left flex items-start gap-3 rounded-xl border p-3.5 transition-all ${
                  isSelected
                    ? "border-primary/40 bg-primary/5"
                    : "border-border hover:border-primary/30"
                } ${!method.enabled ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="rounded-lg bg-primary/10 p-2 mt-0.5 flex-shrink-0">
                  {applying && isSelected ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <Icon className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{method.title}</p>
                    <span
                      className={`text-sm font-bold flex-shrink-0 ${
                        method.price <= 0 ? "text-green-600" : "text-foreground"
                      }`}
                    >
                      {method.price <= 0 ? "FREE" : `\u20C1 ${method.price.toLocaleString()}`}
                    </span>
                  </div>
                  {isSelected && applying ? (
                    <p className="text-xs text-muted-foreground mt-0.5">Updating cart…</p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selected && !applying && !applyError ? (
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5" />
          <span>
            <span className="font-semibold text-foreground">{selected.title}</span> selected
          </span>
        </div>
      ) : null}

      {applyError ? <p className="mt-2 text-xs text-destructive">{applyError}</p> : null}

      <div className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground">
        <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
        <span>Delivery times may vary for remote areas.</span>
      </div>
    </section>
  );
}
