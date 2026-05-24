import "server-only";

import { createCart } from "@/lib/api/cart";
import { extractQuoteIdFromCreateCartBody } from "@/lib/api/cart-parse";
import { getStorefrontApiBaseUrl } from "@/lib/env/public";

type MergeMaskedCartResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

export async function mergeMaskedCartRequest(params: {
  handshake: string;
  mage: string;
  quoteId: string;
  customerId: string | number;
  storeId: string | number;
}): Promise<MergeMaskedCartResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/mergeQuote/${encodeURIComponent(params.quoteId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.handshake}`,
      mage: `Bearer ${params.mage}`,
    },
    body: JSON.stringify({
      customerId: params.customerId,
      storeId: params.storeId,
    }),
    cache: "no-store",
  });

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) return { ok: false, status: res.status, body };
  return { ok: true, status: res.status, body };
}

export async function createCustomerCartAfterMerge(params: {
  handshake: string;
  mage: string;
}): Promise<{ ok: true; quoteId: string } | { ok: false; status: number; body: unknown }> {
  const created = await createCart(params);
  if (!created.ok) return { ok: false, status: created.status, body: created.body };

  const quoteId = extractQuoteIdFromCreateCartBody(created.body);
  if (!quoteId) return { ok: false, status: created.status, body: created.body };

  return { ok: true, quoteId };
}
