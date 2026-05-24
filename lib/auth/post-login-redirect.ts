import { pathContainsUndefined } from "@/lib/i18n/safe-navigation-utils";

/** Safe relative path after login (locale-agnostic — prefix locale on the client). */
export function normalizePostLoginPath(path: string | undefined): string {
  if (!path || typeof path !== "string") return "/account";
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/account";
  if (pathContainsUndefined(trimmed)) return "/account";

  const withoutLocale = trimmed.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";
  return withoutLocale.startsWith("/") ? withoutLocale : `/${withoutLocale}`;
}
