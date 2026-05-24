"use server";

import { cookies } from "next/headers";

import { STOREFRONT_SESSION_COOKIES } from "@/lib/session/constants";

/** Clear quote after successful order (legacy deletes quote on success page). */
export async function clearQuoteAfterSuccessAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(STOREFRONT_SESSION_COOKIES.quote);
}
