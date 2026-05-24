"use client";

import type { PaymentMethodOption } from "@/lib/checkout/map-checkout-data";
import { getPaymentMethodDisplay } from "@/lib/checkout/integrated-payment-methods";
import { PaymentMethodIcon } from "@/lib/checkout/payment-method-icon";
import { CreditCard, Package } from "lucide-react";

type CheckoutPaymentMethodPickerProps = {
  methods: PaymentMethodOption[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
  disabled?: boolean;
};

const LOGO_CODES = new Set([
  "aps_fort_cc",
  "baseetapayment",
  "tabby_installments",
  "tamara_pay_by_instalments_4",
  "cashondelivery",
  "phoenix_cashondelivery",
  "free",
]);

function PaymentMethodFallbackIcon({ code }: { code: string }) {
  if (code.includes("cash") || code === "free") {
    return <Package className="h-5 w-5 text-amber-500 flex-shrink-0" />;
  }
  return <CreditCard className="h-5 w-5 text-primary flex-shrink-0" />;
}

export function CheckoutPaymentMethodPicker({
  methods,
  selectedCode,
  onSelect,
  disabled,
}: CheckoutPaymentMethodPickerProps) {
  if (methods.length === 0) {
    return (
      <p className="text-sm text-muted-foreground rounded-lg border border-border bg-secondary/30 px-3 py-2">
        No payment methods are available for this order. Try a different shipping option or contact
        support.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {methods.map((pm) => {
        const selected = selectedCode === pm.code;
        const display = getPaymentMethodDisplay(pm);

        return (
          <button
            key={pm.code}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(pm.code)}
            style={{ minHeight: 0 }}
            className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition-all disabled:opacity-50 ${
              selected
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/40"
            }`}
          >
            <div
              className={`flex-shrink-0 flex justify-center ${
                pm.code === "aps_fort_cc" ? "w-20 sm:w-24" : "w-12 sm:w-14"
              }`}
            >
              {LOGO_CODES.has(pm.code) ? (
                <PaymentMethodIcon
                  code={pm.code}
                  title={display.label}
                  className={`object-contain ${
                    pm.code === "aps_fort_cc"
                      ? "h-8 w-full max-w-[96px]"
                      : "h-7 w-auto max-w-[72px]"
                  }`}
                />
              ) : (
                <PaymentMethodFallbackIcon code={pm.code} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground leading-snug">{display.label}</p>
              {display.subtitle ? (
                <p className="text-[10px] text-muted-foreground mt-0.5">{display.subtitle}</p>
              ) : null}
            </div>
            <div
              className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                selected ? "border-primary" : "border-muted-foreground/40"
              }`}
              aria-hidden
            >
              {selected ? <div className="h-2 w-2 rounded-full bg-primary" /> : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
