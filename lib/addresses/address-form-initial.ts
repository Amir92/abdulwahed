import { magentoAddressToForm } from "@/lib/addresses/magento-address";
import type { NationalAddressFormData } from "@/lib/addresses/types";
import type { CheckoutAddress } from "@/lib/checkout/map-checkout-data";

export function checkoutAddressToFormInitial(
  address: CheckoutAddress
): Partial<NationalAddressFormData> {
  if (address.magento) {
    return magentoAddressToForm(address.magento);
  }
  return {
    label:
      address.label === "Work" || address.label === "Other"
        ? address.label
        : "Home",
    name: address.name,
    phone: address.phone,
    city: address.city,
  };
}
