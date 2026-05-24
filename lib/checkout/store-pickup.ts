import type { ShippingMethodOption } from "@/lib/checkout/map-checkout-data";

/** Magento shipping method code for Amasty store pickup. */
export const STORE_PICKUP_SHIPPING_CODE = "amstorepickup_amstorepickup";

/**
 * Store pickup is disabled in checkout until store locator + `am_pickup` flow is wired.
 * Set `NEXT_PUBLIC_ENABLE_STORE_PICKUP=true` to show the method again (WIP).
 */
export function isStorePickupEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_STORE_PICKUP === "true";
}

export function isStorePickupMethod(code: string): boolean {
  return code === STORE_PICKUP_SHIPPING_CODE;
}

export function filterCheckoutShippingMethods(
  methods: ShippingMethodOption[]
): ShippingMethodOption[] {
  if (isStorePickupEnabled()) return methods;
  return methods.filter((m) => !isStorePickupMethod(m.code));
}
