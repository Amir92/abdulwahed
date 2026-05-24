import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders, type StorefrontCartAuth } from "@/lib/api/cart-headers";

type PayfortApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parsePayfortResponse(res: Response): Promise<PayfortApiResult> {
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

/** Signed Payfort params after order — legacy `getPayfortSetPaymentMethodByOrderId`. */
export async function getPayfortOrderSettings(
  handshake: string,
  quote: string,
  orderId: string
): Promise<PayfortApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/payfort/get-order-settings/${encodeURIComponent(orderId)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${handshake}`,
      quote: `Bearer ${quote}`,
    },
    cache: "no-store",
  });
  return parsePayfortResponse(res);
}

/** Saved card — legacy `payfortVault` after `createOrder` with `aps_fort_vault`. */
export async function payfortVaultOrder(params: {
  handshake: string;
  mage: string;
  orderId: string;
  cvv: string;
  publicHash: string;
}): Promise<PayfortApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/payfort/vault-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.handshake}`,
      mage: `Bearer ${params.mage}`,
    },
    body: JSON.stringify({
      cvv: params.cvv,
      orderId: params.orderId,
      publicHash: params.publicHash,
    }),
    cache: "no-store",
  });
  return parsePayfortResponse(res);
}
