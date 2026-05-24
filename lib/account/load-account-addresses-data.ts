import "server-only";

import { getCustomerAddressesApi } from "@/lib/api/customer-address";
import type { AccountCustomerView } from "@/lib/customer/account-mappers";
import { extractStorefrontErrorMessage } from "@/lib/api/storefront-error";
import { mapCustomerAddresses, type CheckoutAddress } from "@/lib/checkout/map-checkout-data";
import { loadAccountCustomerBrief } from "@/lib/account/load-account-orders-data";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export type AccountAddressesPageData = {
  customer: AccountCustomerView | null;
  addresses: CheckoutAddress[];
  loadError: string | null;
};

/** Server data for `/account/addresses` — customer card + initial address list. */
export async function loadAccountAddressesPageData(): Promise<AccountAddressesPageData> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) {
    return { customer: null, addresses: [], loadError: null };
  }

  const customer = await loadAccountCustomerBrief();
  const res = await getCustomerAddressesApi(session.handshake, session.mage);

  if (!res.ok) {
    return {
      customer,
      addresses: [],
      loadError:
        extractStorefrontErrorMessage(res.body) ?? "We couldn't load your addresses. Please try again.",
    };
  }

  return {
    customer,
    addresses: mapCustomerAddresses(res.body),
    loadError: null,
  };
}
