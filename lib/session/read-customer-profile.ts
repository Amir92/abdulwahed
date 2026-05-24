import "server-only";

import { cookies } from "next/headers";

import { CUSTOMER_PROFILE_COOKIE } from "@/lib/session/constants";

export type CustomerProfileCookie = {
  id?: number | string;
  storeId?: number | string;
  email?: string;
  firstName?: string;
  lastName?: string;
};

export async function readCustomerProfile(): Promise<CustomerProfileCookie | null> {
  const jar = await cookies();
  const raw = jar.get(CUSTOMER_PROFILE_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerProfileCookie;
  } catch {
    return null;
  }
}
