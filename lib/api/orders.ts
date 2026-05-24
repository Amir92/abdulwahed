import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders } from "@/lib/api/cart-headers";

type OrderApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseOrderResponse(res: Response): Promise<OrderApiResult> {
  let body: unknown = null;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) return { ok: false, status: res.status, body };
  return { ok: true, status: res.status, body };
}

/**
 * Legacy `getOrderByID` — `GET /customer/orders/:orderId`.
 * Callers must pass `mage` until the API rejects handshake-only access (backend TODO).
 */
export async function getOrderById(
  handshake: string,
  orderId: string,
  mage: string
): Promise<OrderApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/orders/${encodeURIComponent(orderId)}`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseOrderResponse(res);
}

/**
 * Legacy `getAllUserOrders` — `GET /customer/orders?searchCriteria[...]`.
 * Filter by `customer_id` matches Magento customer entity id.
 */
export async function listCustomerOrders(
  handshake: string,
  mage: string,
  customerId: string | number,
  pageSize = 50,
  currentPage = 1
): Promise<OrderApiResult> {
  const base = getStorefrontApiBaseUrl();
  const id = encodeURIComponent(String(customerId));
  const page = encodeURIComponent(String(currentPage));
  const size = encodeURIComponent(String(pageSize));
  const qs = [
    `searchCriteria[filter_groups][0][filters][0][field]=customer_id`,
    `searchCriteria[filter_groups][0][filters][0][value]=${id}`,
    `searchCriteria[page_size]=${size}`,
    `searchCriteria[current_page]=${page}`,
    `searchCriteria[sortOrders][0][field]=created_at`,
    `searchCriteria[sortOrders][0][direction]=DESC`,
  ].join("&");

  const res = await fetch(`${base}/customer/orders?${qs}`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseOrderResponse(res);
}

/**
 * Guest-style tracking lookup (legacy track-order page).
 * **`POST /customer/order-tracking-details`** — handshake only (no `mage` in legacy `orders.js`).
 */
export async function postOrderTrackingDetails(
  handshake: string,
  incrementId: string,
  email: string
): Promise<OrderApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/order-tracking-details`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
    },
    body: JSON.stringify({
      increment_id: incrementId.trim(),
      email: email.trim(),
    }),
    cache: "no-store",
  });
  return parseOrderResponse(res);
}

/** Restore cart after failed payment — legacy `POST /cart/active`. */
export async function restoreActiveCart(
  handshake: string,
  orderId: string,
  mage?: string
): Promise<OrderApiResult> {
  const base = getStorefrontApiBaseUrl();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${handshake}`,
  };
  if (mage) headers.mage = `Bearer ${mage}`;

  const res = await fetch(`${base}/cart/active`, {
    method: "POST",
    headers,
    body: JSON.stringify({ order_id: orderId }),
    cache: "no-store",
  });
  return parseOrderResponse(res);
}
