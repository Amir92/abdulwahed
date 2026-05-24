import { pathContainsUndefined } from "@/lib/i18n/safe-navigation-utils";

/** Absolute http(s) URL for Payfort / BNPL — blocks `undefined` in path/host. */
export function isValidPaymentGatewayUrl(url: string): boolean {
  const trimmed = url?.trim() ?? "";
  if (!trimmed || pathContainsUndefined(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (pathContainsUndefined(parsed.pathname) || pathContainsUndefined(parsed.host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function paymentGatewayUrlError(url: string): string | null {
  if (isValidPaymentGatewayUrl(url)) return null;
  return "Payment gateway URL is missing or invalid. Check API / Payfort configuration.";
}
