"use client";

import {
  Briefcase,
  CheckCircle2,
  Home,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import type { CheckoutAddress } from "@/lib/checkout/map-checkout-data";

const labelIcons: Record<string, typeof Home> = {
  Home,
  Work: Briefcase,
  Other: MapPin,
};

export type AddressCardProps = {
  address: CheckoutAddress;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
};

export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: AddressCardProps) {
  const Icon = labelIcons[address.label] ?? MapPin;

  return (
    <div
      className={`relative rounded-2xl border-2 bg-card p-4 transition-all ${
        address.default ? "border-primary" : "border-border"
      }`}
    >
      {address.default ? (
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
          <CheckCircle2 className="h-3 w-3" /> Default
        </span>
      ) : null}

      <div className="flex items-center gap-2 mb-3">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
            address.default ? "bg-primary/10" : "bg-secondary"
          }`}
        >
          <Icon
            className={`h-4 w-4 ${
              address.default ? "text-primary" : "text-muted-foreground"
            }`}
          />
        </div>
        <span className="text-sm font-bold text-foreground">{address.label}</span>
      </div>

      <div className="space-y-0.5 mb-3">
        <p className="text-sm font-semibold text-foreground">{address.name}</p>
        <p className="text-xs text-muted-foreground">{address.phone}</p>
        <p className="text-xs text-muted-foreground mt-1">{address.line1}</p>
        <p className="text-xs text-muted-foreground">{address.city}</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {!address.default ? (
          <button
            type="button"
            onClick={onSetDefault}
            style={{ minHeight: 0 }}
            className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
          >
            <CheckCircle2 className="h-3 w-3" />
            Set as Default
          </button>
        ) : null}
        <button
          type="button"
          onClick={onEdit}
          style={{ minHeight: 0 }}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
        {!address.default ? (
          <button
            type="button"
            onClick={onDelete}
            style={{ minHeight: 0 }}
            className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
