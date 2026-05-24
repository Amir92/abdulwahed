import type { SavedCardOption } from "@/lib/checkout/map-payfort";

export type AccountPaymentCardNetwork = "visa" | "mastercard" | "mada" | "amex";

/** Saved Payfort token row for `/account/payment` UI (read-only; token = `publicHash`). */
export type AccountPaymentCardView = {
  id: string;
  network: AccountPaymentCardNetwork;
  last4: string;
  holderLabel: string;
  expiryLabel: string;
  isDefault: boolean;
};

function last4FromMasked(masked: string): string {
  const digits = masked.replace(/\D/g, "");
  if (digits.length >= 4) return digits.slice(-4);
  const m = masked.match(/(\d{4})\s*$/);
  return m ? m[1] : "••••";
}

function networkFromPayfortRow(card: SavedCardOption): AccountPaymentCardNetwork {
  const t = card.type.toLowerCase();
  if (t.includes("visa")) return "visa";
  if (t.includes("master")) return "mastercard";
  if (t.includes("mada")) return "mada";
  if (t.includes("amex") || t.includes("american")) return "amex";
  const d = card.maskedCC.replace(/\D/g, "");
  const first = d.charAt(0);
  if (first === "4") return "visa";
  if (first === "5") return "mastercard";
  return "visa";
}

function formatExpiryLabel(expirationDate: string): string {
  const s = expirationDate.trim();
  if (!s) return "—";
  const m = s.match(/^(\d{1,2})[\/\-](\d{2,4})$/);
  if (m) return `${m[1].padStart(2, "0")}/${m[2].slice(-2)}`;
  const ym = s.match(/^(\d{4})[\/\-](\d{2})$/);
  if (ym) return `${ym[2]}/${ym[1].slice(-2)}`;
  return s;
}

export function mapSavedCardOptionsToAccountViews(cards: SavedCardOption[]): AccountPaymentCardView[] {
  return cards.map((c, index) => ({
    id: c.publicHash,
    network: networkFromPayfortRow(c),
    last4: last4FromMasked(c.maskedCC),
    holderLabel: "Saved card",
    expiryLabel: formatExpiryLabel(c.expirationDate),
    isDefault: index === 0,
  }));
}
