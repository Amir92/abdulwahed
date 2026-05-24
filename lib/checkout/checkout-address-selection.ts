import type { CheckoutAddress } from "@/lib/checkout/map-checkout-data";

const STORAGE_KEY = "awh_checkout_address_id";

export function readStoredCheckoutAddressId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStoredCheckoutAddressId(id: string | number): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, String(id));
  } catch {
    // ignore quota / private mode
  }
}

/** Pick address for checkout UI: stored preference → Magento default → newest → first. */
export function pickCheckoutAddressId(
  addresses: CheckoutAddress[],
  options?: { preferredId?: string | number | null; useStorage?: boolean }
): string | number {
  if (addresses.length === 0) return "";

  const preferred = options?.preferredId;
  if (preferred != null && preferred !== "") {
    const hit = addresses.find((a) => String(a.id) === String(preferred));
    if (hit) return hit.id;
  }

  if (options?.useStorage !== false) {
    const stored = readStoredCheckoutAddressId();
    if (stored) {
      const hit = addresses.find((a) => String(a.id) === stored);
      if (hit) return hit.id;
    }
  }

  const defaultAddr = addresses.find((a) => a.default);
  if (defaultAddr) return defaultAddr.id;

  const newest = [...addresses].sort((a, b) => Number(b.id) - Number(a.id))[0];
  return newest?.id ?? addresses[0].id;
}
