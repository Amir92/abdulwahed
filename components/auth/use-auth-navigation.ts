"use client";

import { useSafeLocaleNavigation } from "@/components/i18n/use-safe-locale-navigation";
import { normalizePostLoginPath } from "@/lib/i18n/auth-navigation";

/** Client navigation after login/logout — uses `window.location`, not next-intl `useRouter()`. */
export function useAuthNavigation() {
  const { navigate } = useSafeLocaleNavigation();

  return {
    navigate: (path: string) => navigate(normalizePostLoginPath(path)),
  };
}
