/** Prefix `/en` or `/ar` when the path is locale-agnostic (e.g. `/account` → `/ar/account`). */
export function withActiveLocale(returnPath: string, locale: string): string {
  const loc = locale === "ar" || locale === "en" ? locale : "en";
  const path = returnPath?.trim() || "/account";
  if (path.match(/^\/(en|ar)(\/|$)/)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `/${loc}${p}`;
}
