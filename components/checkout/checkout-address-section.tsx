"use client";

import { useState, useTransition } from "react";
import {
  ChevronDown,
  ChevronUp,
  Edit2,
  MapPin,
  Plus,
} from "lucide-react";
import { NationalAddressForm } from "@/components/addresses/national-address-form";
import {
  saveCustomerAddressAction,
} from "@/app/actions/addresses";
import { checkoutAddressToFormInitial } from "@/lib/addresses/address-form-initial";
import type { NationalAddressFormData } from "@/lib/addresses/types";
import type { CheckoutAddress } from "@/lib/checkout/map-checkout-data";

export type CheckoutAddressSectionProps = {
  addresses: CheckoutAddress[];
  selectedId: number | string;
  selectionLoading?: boolean;
  onSelect: (id: number | string) => void;
  onAddressesChange: (addresses: CheckoutAddress[]) => void;
};

// NOTE: Full address flow (region picker polish, edit defaults, etc.) — follow-up later.

export function CheckoutAddressSection({
  addresses,
  selectedId,
  selectionLoading = false,
  onSelect,
  onAddressesChange,
}: CheckoutAddressSectionProps) {
  const [showList, setShowList] = useState(false);
  const [mode, setMode] = useState<"none" | "add" | "edit">("none");
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();

  const selected = addresses.find((a) => String(a.id) === String(selectedId));
  const editing = addresses.find((a) => String(a.id) === String(editingId));

  const persistAddress = (form: NationalAddressFormData) => {
    setAddressError(null);
    startSave(async () => {
      const result = await saveCustomerAddressAction(form, {
        addressId: mode === "edit" && editingId != null ? editingId : undefined,
        makeDefault: addresses.length === 0,
      });
      if (!result.ok) {
        setAddressError(result.message ?? "Could not save address.");
        return;
      }
      const prevIds = new Set(addresses.map((a) => String(a.id)));
      onAddressesChange(result.addresses);

      // Select the address that was just added/updated (not the old account default).
      let saved: CheckoutAddress | undefined;
      if (mode === "edit" && editingId != null) {
        saved = result.addresses.find((a) => String(a.id) === String(editingId));
      } else if (mode === "add" || result.addresses.length > prevIds.size) {
        saved =
          result.addresses.find((a) => !prevIds.has(String(a.id))) ??
          [...result.addresses].sort(
            (a, b) => Number(b.id) - Number(a.id)
          )[0];
      } else {
        saved = result.addresses.find((a) => a.default) ?? result.addresses[0];
      }
      if (saved) onSelect(saved.id);
      setMode("none");
      setEditingId(null);
      setShowList(false);
    });
  };

  if (addresses.length === 0 && mode === "none") {
    return (
      <section className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            1
          </div>
          <h2 className="text-base font-bold text-foreground">Delivery Address</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Add a Saudi national address to continue with delivery.
        </p>
        {addressError ? (
          <p className="text-sm text-destructive">{addressError}</p>
        ) : null}
        <NationalAddressForm
          key="checkout-address-add-empty"
          onSave={persistAddress}
          onCancel={() => setMode("none")}
          saving={saving}
          saveLabel="Save & Continue"
        />
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            1
          </div>
          <h2 className="text-base font-bold text-foreground">Delivery Address</h2>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          onClick={() => setShowList(!showList)}
          style={{ minHeight: 0 }}
        >
          {showList ? "Hide" : "Change"}
          {showList ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {addressError ? (
        <p className="text-sm text-destructive mb-3">{addressError}</p>
      ) : null}

      {selectionLoading ? (
        <div
          className="rounded-xl border border-border bg-secondary/40 p-3 animate-pulse"
          aria-hidden
        >
          <div className="h-4 w-24 rounded bg-secondary mb-2" />
          <div className="h-3 w-40 rounded bg-secondary mb-1" />
          <div className="h-3 w-56 rounded bg-secondary" />
        </div>
      ) : null}

      {!selectionLoading && selected ? (
        <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
          <div className="mt-0.5 rounded-lg bg-primary/10 p-1.5">
            <MapPin className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-bold text-primary uppercase tracking-wide">
                {selected.label}
              </span>
              {selected.default ? (
                <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary">
                  Default
                </span>
              ) : null}
            </div>
            <p className="text-sm font-semibold text-foreground">{selected.name}</p>
            <p className="text-xs text-muted-foreground">{selected.phone}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {selected.line1}, {selected.city}
            </p>
          </div>
          <button
            type="button"
            style={{ minHeight: 0 }}
            className="text-muted-foreground hover:text-primary"
            onClick={() => {
              setEditingId(selected.id);
              setMode("edit");
              setShowList(false);
            }}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {showList ? (
        <div className="mt-3 space-y-2">
          {addresses
            .filter((a) => String(a.id) !== String(selectedId))
            .map((addr) => (
              <button
                key={String(addr.id)}
                type="button"
                onClick={() => {
                  onSelect(addr.id);
                  setShowList(false);
                }}
                style={{ minHeight: 0 }}
                className="w-full text-left flex items-start gap-3 rounded-xl border border-border bg-secondary/30 p-3 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <div className="mt-0.5 rounded-lg bg-secondary p-1.5">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                    {addr.label}
                  </span>
                  <p className="text-sm font-semibold text-foreground">{addr.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {addr.line1}, {addr.city}
                  </p>
                </div>
              </button>
            ))}
          <button
            type="button"
            style={{ minHeight: 0 }}
            onClick={() => {
              setMode("add");
              setEditingId(null);
              setShowList(false);
            }}
            className="w-full flex items-center gap-2 rounded-xl border border-dashed border-primary/40 p-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add new address
          </button>
        </div>
      ) : null}

      {mode === "add" || mode === "edit" ? (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-foreground mb-3">
            {mode === "add" ? "Add New Address" : "Edit Address"}
          </h3>
          <NationalAddressForm
            key={mode === "edit" ? `edit-${editingId}` : "add"}
            initial={
              mode === "edit" && editing
                ? checkoutAddressToFormInitial(editing)
                : undefined
            }
            onSave={persistAddress}
            onCancel={() => {
              setMode("none");
              setEditingId(null);
            }}
            saving={saving}
            saveLabel={mode === "add" ? "Save & Use" : "Update Address"}
          />
        </div>
      ) : null}
    </section>
  );
}
