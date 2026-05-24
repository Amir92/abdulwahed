import "server-only";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { prefixLocalePath, resolveAppLocale } from "@/lib/i18n/safe-navigation-utils";

export { pathContainsUndefined, prefixLocalePath, resolveAppLocale } from "@/lib/i18n/safe-navigation-utils";

/** Server Components — always pass explicit `locale` to next-intl v4 `redirect()`. */
export async function localizedRedirect(href: string): Promise<never> {
  const locale = await getLocale();
  redirect({ href, locale: resolveAppLocale(locale) });
  throw new Error("REDIRECT");
}
