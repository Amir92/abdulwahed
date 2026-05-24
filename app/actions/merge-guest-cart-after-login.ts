"use server";

import { cookies } from "next/headers";

import { createCustomerCartAfterMerge, mergeMaskedCartRequest } from "@/lib/api/cart-session";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  QUOTE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";
import { shouldMergeMaskedGuestQuote } from "@/lib/session/masked-quote";

export type MergeGuestCartAfterLoginInput = {
  customerId: string | number;
  storeId: string | number;
};

export type MergeGuestCartAfterLoginResult =
  | { ok: true; merged: false; reason: "NO_QUOTE" | "QUOTE_ALREADY_CUSTOMER" }
  | { ok: true; merged: true; quoteId: string }
  | { ok: false; code: "NO_HANDSHAKE" | "NO_MAGE" | "MERGE_FAILED" | "CREATE_CART_FAILED"; detail?: unknown };

export async function mergeGuestCartAfterLogin(
  input: MergeGuestCartAfterLoginInput
): Promise<MergeGuestCartAfterLoginResult> {
  const jar = await cookies();
  const handshake = jar.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;
  const mage = jar.get(STOREFRONT_SESSION_COOKIES.mage)?.value;
  const quote = jar.get(STOREFRONT_SESSION_COOKIES.quote)?.value;

  if (!handshake) return { ok: false, code: "NO_HANDSHAKE" };
  if (!mage) return { ok: false, code: "NO_MAGE" };

  if (!quote) {
    return { ok: true, merged: false, reason: "NO_QUOTE" };
  }

  if (!shouldMergeMaskedGuestQuote(quote)) {
    return { ok: true, merged: false, reason: "QUOTE_ALREADY_CUSTOMER" };
  }

  const merged = await mergeMaskedCartRequest({
    handshake,
    mage,
    quoteId: quote,
    customerId: input.customerId,
    storeId: input.storeId,
  });

  if (!merged.ok) {
    return { ok: false, code: "MERGE_FAILED", detail: merged.body };
  }

  const created = await createCustomerCartAfterMerge({ handshake, mage });
  if (!created.ok) {
    return { ok: false, code: "CREATE_CART_FAILED", detail: created.body };
  }

  jar.set(STOREFRONT_SESSION_COOKIES.quote, created.quoteId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
  });

  return { ok: true, merged: true, quoteId: created.quoteId };
}
