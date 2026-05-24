import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders, type StorefrontCartAuth } from "@/lib/api/cart-headers";

export type CartApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseCartResponse(res: Response): Promise<CartApiResult> {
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

/** Guest or logged-in: `mage` omitted for guest cart create. */
export async function createCart(auth: Pick<StorefrontCartAuth, "handshake" | "mage">): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/create`, {
    method: "POST",
    headers: {
      ...buildStorefrontCartHeaders({ handshake: auth.handshake, mage: auth.mage }),
      Credential: "true",
    },
    body: JSON.stringify({ device: "Web" }),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

export async function getCartDetails(auth: StorefrontCartAuth): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/details/total`, {
    method: "GET",
    headers: buildStorefrontCartHeaders(auth),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

export async function addItemToCart(
  auth: StorefrontCartAuth,
  params: { sku: string; qty: number; quoteId: string }
): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const cartItem = {
    sku: params.sku,
    qty: String(params.qty),
    quote_id: params.quoteId,
  };

  const res = await fetch(`${base}/cart/add/items/v2`, {
    method: "POST",
    headers: buildStorefrontCartHeaders(auth),
    body: JSON.stringify({ cartItem, device: "Web" }),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

export async function updateCartItem(
  auth: StorefrontCartAuth,
  params: { itemId: number | string; qty: number }
): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/update/items/${params.itemId}`, {
    method: "PUT",
    headers: buildStorefrontCartHeaders(auth),
    body: JSON.stringify({
      cartItem: { qty: params.qty, item_id: params.itemId },
    }),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

/** Legacy `GET /cart/clearCart/:quote/:isMask` — empty cart before restore. */
export async function clearCart(
  handshake: string,
  quote: string
): Promise<CartApiResult> {
  const isMask = /^\d+$/.test(quote) ? "1" : "0";
  const base = getStorefrontApiBaseUrl();
  const adminToken = process.env.NEXT_PUBLIC_ADMIN_TOKEN;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${handshake}`,
  };
  if (adminToken) headers.admin = `Bearer ${adminToken}`;

  const res = await fetch(
    `${base}/cart/clearCart/${encodeURIComponent(quote)}/${isMask}`,
    { method: "GET", headers, cache: "no-store" }
  );
  return parseCartResponse(res);
}

export async function deleteCartItem(
  auth: StorefrontCartAuth,
  params: { itemId: number | string }
): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/delete/items/${params.itemId}`, {
    method: "DELETE",
    headers: buildStorefrontCartHeaders(auth),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

/** Legacy `PUT /customer/applyCoupon/:code`. */
export async function applyCartCoupon(
  auth: StorefrontCartAuth,
  couponCode: string
): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const encoded = encodeURIComponent(couponCode.trim());
  const res = await fetch(`${base}/customer/applyCoupon/${encoded}`, {
    method: "PUT",
    headers: buildStorefrontCartHeaders(auth),
    cache: "no-store",
  });
  return parseCartResponse(res);
}

/** Legacy `DELETE /customer/deleteCoupon`. */
export async function deleteCartCoupon(auth: StorefrontCartAuth): Promise<CartApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/deleteCoupon`, {
    method: "DELETE",
    headers: buildStorefrontCartHeaders(auth),
    cache: "no-store",
  });
  return parseCartResponse(res);
}
