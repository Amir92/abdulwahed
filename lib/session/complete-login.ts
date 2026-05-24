import "server-only";

import { cookies } from "next/headers";

import type { ParsedLoginPayload } from "@/lib/api/auth-parse";
import { mergeGuestCartAfterLogin } from "@/app/actions/merge-guest-cart-after-login";
import {
  CUSTOMER_PROFILE_COOKIE,
  DEFAULT_SESSION_COOKIE_PATH,
  MAGE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";

export type CompleteLoginResult = {
  merge: Awaited<ReturnType<typeof mergeGuestCartAfterLogin>>;
};

/** Set `mage` (+ optional profile cookie), then merge guest cart if applicable. */
export async function completeLoginSession(
  payload: ParsedLoginPayload
): Promise<CompleteLoginResult> {
  const jar = await cookies();

  jar.set(STOREFRONT_SESSION_COOKIES.mage, payload.mage, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAGE_COOKIE_MAX_AGE_SECONDS,
    httpOnly: true,
  });

  jar.set(
    CUSTOMER_PROFILE_COOKIE,
    JSON.stringify({
      id: payload.customerId,
      storeId: payload.storeId,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
    }),
    {
      path: DEFAULT_SESSION_COOKIE_PATH,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: MAGE_COOKIE_MAX_AGE_SECONDS,
    }
  );

  const merge = await mergeGuestCartAfterLogin({
    customerId: payload.customerId,
    storeId: payload.storeId,
  });

  return { merge };
}
