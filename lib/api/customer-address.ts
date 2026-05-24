import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders } from "@/lib/api/cart-headers";

type AddressApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseAddressResponse(res: Response): Promise<AddressApiResult> {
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

function addressHeaders(handshake: string, mage: string): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...Object.fromEntries(
      Object.entries(buildStorefrontCartHeaders({ handshake, mage })).map(([k, v]) => [k, String(v)])
    ),
  };

  const adminToken = process.env.NEXT_PUBLIC_ADMIN_TOKEN;
  if (adminToken) {
    headers.admin = `Bearer ${adminToken}`;
  }

  return headers;
}

/** Legacy address region list (`GET /customer/getCities`). */
export async function getCustomerCitiesApi(
  handshake: string,
  mage: string
): Promise<AddressApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/getCities`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseAddressResponse(res);
}

export async function getCustomerAddressesApi(
  handshake: string,
  mage: string
): Promise<AddressApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/address`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseAddressResponse(res);
}

export async function saveCustomerAddressApi(
  handshake: string,
  mage: string,
  address: Record<string, unknown>
): Promise<AddressApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/address`, {
    method: "PUT",
    headers: addressHeaders(handshake, mage),
    body: JSON.stringify({ address }),
    cache: "no-store",
  });
  return parseAddressResponse(res);
}

export async function deleteCustomerAddressApi(
  handshake: string,
  mage: string,
  addressId: string | number
): Promise<AddressApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/address/${encodeURIComponent(String(addressId))}`, {
    method: "DELETE",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseAddressResponse(res);
}
