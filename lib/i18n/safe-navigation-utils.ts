import type { AppLocale } from "@/i18n/routing";

/** Reject paths/URLs that contain the literal substring `undefined` (common bug). */
export function pathContainsUndefined(value: string): boolean {
  return value.includes("undefined");
}

export function resolveAppLocale(locale: string | undefined | null): AppLocale {
  return locale === "ar" || locale === "en" ? locale : "en";
}

/** `/account` → `/en/account` (path must be locale-agnostic). */
export function prefixLocalePath(locale: string | undefined | null, path: string): string {
  const loc = resolveAppLocale(locale);
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || pathContainsUndefined(trimmed)) {
    return `/${loc}/account`;
  }
  if (trimmed.match(/^\/(en|ar)(\/|$)/)) return trimmed;
  return `/${loc}${trimmed}`;
}
