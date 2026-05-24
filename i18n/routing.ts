import { defineRouting } from "next-intl/routing";

import { STORE_LOCALE_COOKIE } from "@/lib/session/constants";

/**
 * URL prefix is always `/en/...` or `/ar/...` (see `localePrefix: "always"`).
 * `defaultLocale` matches storefront handshake default (`NEXT_PUBLIC_STORE_LOCALE` / `awh_store`).
 */
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
  /** Reuse legacy store cookie so `POST /handshake` body `{ store }` stays aligned with the visible locale. */
  localeCookie: {
    name: STORE_LOCALE_COOKIE,
    sameSite: "lax",
    path: "/",
  },
});

export type AppLocale = (typeof routing.locales)[number];
