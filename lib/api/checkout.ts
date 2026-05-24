import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders, type StorefrontCartAuth } from "@/lib/api/cart-headers";

type CheckoutApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseCheckoutResponse(res: Response): Promise<CheckoutApiResult> {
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

export async function getRegions(handshake: string): Promise<CheckoutApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/regions/sa`, {
    method: "GET",
    headers: { Authorization: `Bearer ${handshake}` },
    cache: "no-store",
  });
  return parseCheckoutResponse(res);
}

export async function getCustomerAddresses(
  handshake: string,
  mage: string
): Promise<CheckoutApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/address`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseCheckoutResponse(res);
}

export async function getAvailablePaymentMethods(
  auth: StorefrontCartAuth
): Promise<CheckoutApiResult> {
  const checkQuote = auth.mage ? "0" : "1";
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/mstore/available-payment-methods/${checkQuote}`, {
    method: "GET",
    headers: buildStorefrontCartHeaders(auth),
    cache: "no-store",
  });
  return parseCheckoutResponse(res);
}

export async function getShippingMethods(
  auth: StorefrontCartAuth,
  regionId: string | number
): Promise<CheckoutApiResult> {
  const checkQuote = auth.mage ? "0" : "1";
  const base = getStorefrontApiBaseUrl();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${auth.handshake}`,
  };
  if (auth.quote) headers.quote = `Bearer ${auth.quote}`;

  const res = await fetch(
    `${base}/mstore/available-shipping-methods/${regionId}/${checkQuote}`,
    { method: "GET", headers, cache: "no-store" }
  );
  return parseCheckoutResponse(res);
}

export async function setShippingAddress(
  auth: StorefrontCartAuth,
  payload: Record<string, unknown>
): Promise<CheckoutApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/shippingaddress`, {
    method: "POST",
    headers: buildStorefrontCartHeaders(auth),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  return parseCheckoutResponse(res);
}

export async function placeOrder(
  auth: StorefrontCartAuth,
  params: { email: string; paymentMethod: string }
): Promise<CheckoutApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/createOrder`, {
    method: "POST",
    headers: buildStorefrontCartHeaders(auth),
    body: JSON.stringify({
      email: params.email,
      paymentMethod: { method: params.paymentMethod },
    }),
    cache: "no-store",
  });
  return parseCheckoutResponse(res);
}
