/**
 * Client-side Payfort form POST — mirrors legacy `generatePaymentForm` / `generatePayforVaultForm`.
 */

import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";

export type PayfortCardInput = {
  cardHolderName: string;
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  ccv: string;
};

export function formatPayfortExpiry(month: string, year: string): string {
  const y = String(year).slice(-2);
  const m = String(month).padStart(2, "0").slice(-2);
  return `${y}${m}`;
}

export function buildPayfortNewCardFields(
  signedParams: Record<string, string>,
  card: PayfortCardInput
): Record<string, string> {
  const expire = formatPayfortExpiry(card.expirationMonth, card.expirationYear);
  const cardNumber = card.cardNumber.replace(/\D/g, "");

  return {
    ...signedParams,
    card_number: cardNumber,
    expiry_date: expire,
    remember_me: "YES",
    card_security_code: card.ccv,
    card_holder_name: card.cardHolderName.trim(),
  };
}

export function submitPayfortForm(actionUrl: string, fields: Record<string, string>): void {
  if (!isValidPaymentGatewayUrl(actionUrl)) {
    throw new Error("Invalid Payfort gateway URL");
  }

  const form = document.createElement("form");
  form.method = "POST";
  form.action = actionUrl.trim();
  form.style.display = "none";

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}
