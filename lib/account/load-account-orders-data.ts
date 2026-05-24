import "server-only";

import { getCustomerMe } from "@/lib/api/customer";
import { listCustomerOrders } from "@/lib/api/orders";
import {
  accountCustomerFromProfileCookie,
  mapCustomerMeBody,
  mapCustomerOrdersListBody,
  type AccountCustomerView,
  type OrderListItemView,
} from "@/lib/customer/account-mappers";
import { readCustomerProfile } from "@/lib/session/read-customer-profile";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export type AccountOrdersPageData = {
  customer: AccountCustomerView | null;
  orders: OrderListItemView[];
  ordersError: string | null;
};

/** Session, profile cookie, and `/customer/me` fallback — for `/account` + orders list. */
export async function loadAccountOrdersPageData(): Promise<AccountOrdersPageData> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) {
    return { customer: null, orders: [], ordersError: null };
  }

  const cookieProfile = await readCustomerProfile();
  let customer = cookieProfile ? accountCustomerFromProfileCookie(cookieProfile) : null;

  if (!customer) {
    const me = await getCustomerMe(session.handshake, session.mage);
    if (me.ok) {
      customer = mapCustomerMeBody(me.body);
    }
  }

  if (!customer?.id) {
    return { customer, orders: [], ordersError: null };
  }

  const listRes = await listCustomerOrders(session.handshake, session.mage, customer.id, 50, 1);
  if (!listRes.ok) {
    return {
      customer,
      orders: [],
      ordersError: "We couldn't load your orders. Please try again in a moment.",
    };
  }

  return {
    customer,
    orders: mapCustomerOrdersListBody(listRes.body),
    ordersError: null,
  };
}

/** Customer only (profile cookie + `/customer/me`) — e.g. order detail sidebar. */
export async function loadAccountCustomerBrief(): Promise<AccountCustomerView | null> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) return null;

  const cookieProfile = await readCustomerProfile();
  let customer = cookieProfile ? accountCustomerFromProfileCookie(cookieProfile) : null;

  if (!customer) {
    const me = await getCustomerMe(session.handshake, session.mage);
    if (me.ok) {
      customer = mapCustomerMeBody(me.body);
    }
  }

  return customer;
}
