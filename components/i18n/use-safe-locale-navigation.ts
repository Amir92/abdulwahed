"use client";

import { useParams } from "next/navigation";
import { useCallback } from "react";

import { normalizePostLoginPath } from "@/lib/i18n/auth-navigation";
import { prefixLocalePath, resolveAppLocale } from "@/lib/i18n/safe-navigation-utils";

/**
 * Full-page navigation with an explicit locale prefix.
 * Avoids next-intl `useRouter()` bugs that produce `/undefinedundefined`.
 */
export function useSafeLocaleNavigation() {
  const params = useParams();
  const locale = resolveAppLocale(typeof params?.locale === "string" ? params.locale : null);

  const navigate = useCallback(
    (path: string) => {
      const safe = normalizePostLoginPath(path);
      window.location.assign(prefixLocalePath(locale, safe));
    },
    [locale]
  );

  return { navigate, locale };
}
