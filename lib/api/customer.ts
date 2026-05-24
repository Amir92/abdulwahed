import { getStorefrontApiBaseUrl } from "@/lib/env/public";

import { buildStorefrontCartHeaders } from "@/lib/api/cart-headers";

type CustomerApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseJsonResponse(res: Response): Promise<CustomerApiResult> {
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

/** Legacy `GET /customer/me` — requires `mage`. */
export async function getCustomerMe(handshake: string, mage: string): Promise<CustomerApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/me`, {
    method: "GET",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseJsonResponse(res);
}

async function customerJsonPost(
  handshake: string,
  mage: string,
  path: string,
  body: Record<string, unknown>
): Promise<CustomerApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return parseJsonResponse(res);
}

/** `POST /customer/changeName` */
export async function changeCustomerName(
  handshake: string,
  mage: string,
  params: {
    customerId: string;
    currentPassword: string;
    firstName: string;
    lastName: string;
  }
): Promise<CustomerApiResult> {
  return customerJsonPost(handshake, mage, "/customer/changeName", {
    customerId: params.customerId,
    currentPassword: params.currentPassword,
    firstName: params.firstName,
    lastName: params.lastName,
  });
}

/** `POST /customer/changeEmail` */
export async function changeCustomerEmail(
  handshake: string,
  mage: string,
  params: { customerId: string; newEmail: string; currentPassword: string }
): Promise<CustomerApiResult> {
  return customerJsonPost(handshake, mage, "/customer/changeEmail", {
    customerId: params.customerId,
    newEmail: params.newEmail.trim(),
    currentPassword: params.currentPassword,
  });
}

/** `POST /customer/changePassword` */
export async function changeCustomerPassword(
  handshake: string,
  mage: string,
  params: {
    customerId: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
): Promise<CustomerApiResult> {
  return customerJsonPost(handshake, mage, "/customer/changePassword", {
    customerId: params.customerId,
    currentPassword: params.currentPassword,
    newPassword: params.newPassword,
    confirmPassword: params.confirmPassword,
  });
}

/** `DELETE /customer/deleteCustomer/:id` */
export async function deleteCustomerAccount(
  handshake: string,
  mage: string,
  customerId: string
): Promise<CustomerApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/deleteCustomer/${encodeURIComponent(customerId)}`, {
    method: "DELETE",
    headers: buildStorefrontCartHeaders({ handshake, mage }),
    cache: "no-store",
  });
  return parseJsonResponse(res);
}
