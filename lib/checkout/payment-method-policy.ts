/**
 * Legacy checkout never treats all methods the same:
 * - COD: `createOrder` alone completes checkout (pay on delivery).
 * - Card (Payfort), Tabby, Tamara, Apple Pay: `createOrder` then a gateway redirect/step.
 */

const DIRECT_PLACE_ORDER_CODES = new Set([
  "cashondelivery",
  "phoenix_cashondelivery",
  "free",
]);

const GATEWAY_PAYMENT_CODES = new Set([
  "aps_fort_cc",
  "aps_fort_vault",
  "aps_fort_invoice",
  "mestores_applepay",
  "mestores_applepay_mada",
  "aps_apple",
  "tabby_installments",
  "tamara_pay_by_instalments_4",
  "stc_pay",
  "baseetapayment",
]);

export function canPlaceOrderWithoutGateway(paymentMethodCode: string): boolean {
  return DIRECT_PLACE_ORDER_CODES.has(paymentMethodCode);
}

export function requiresPaymentGateway(paymentMethodCode: string): boolean {
  if (DIRECT_PLACE_ORDER_CODES.has(paymentMethodCode)) return false;
  if (GATEWAY_PAYMENT_CODES.has(paymentMethodCode)) return true;
  // Unknown method: do not auto-complete (safer than creating unpaid orders).
  return true;
}

export function paymentGatewayLabel(paymentMethodCode: string): string {
  if (paymentMethodCode.startsWith("aps_fort") || paymentMethodCode.includes("fort")) {
    return "Payfort";
  }
  if (paymentMethodCode.includes("tabby")) return "Tabby";
  if (paymentMethodCode.includes("tamara")) return "Tamara";
  if (paymentMethodCode === "baseetapayment") return "Baseeta";
  if (paymentMethodCode.includes("apple")) return "Apple Pay";
  return "payment gateway";
}

/** Payfort new card — `createOrder` then hosted Payfort form with card fields. */
export function isPayfortNewCardMethod(paymentMethodCode: string): boolean {
  return paymentMethodCode === "aps_fort_cc";
}

/** Baseeta (بسيطة) — same Payfort hosted flow as card; legacy uses `aps_fort_cc` on createOrder. */
export function isBaseetaMethod(paymentMethodCode: string): boolean {
  return paymentMethodCode === "baseetapayment";
}

export function isTabbyMethod(paymentMethodCode: string): boolean {
  return paymentMethodCode.includes("tabby");
}

export function isTamaraMethod(paymentMethodCode: string): boolean {
  return paymentMethodCode.includes("tamara");
}

export function isPayfortMethod(paymentMethodCode: string): boolean {
  return (
    paymentMethodCode.startsWith("aps_fort") ||
    paymentMethodCode === "baseetapayment"
  );
}
