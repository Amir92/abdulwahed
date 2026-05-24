"use client";

import { useCallback } from "react";

import { useAuthNavigation } from "@/components/auth/use-auth-navigation";

/** Navigate to login when a server action returns `AUTH_REQUIRED` (avoids broken server `redirect()`). */
export function useAuthActionRedirect() {
  const { navigate } = useAuthNavigation();

  return useCallback(
    (result: { ok: boolean; code?: string; redirectTo?: string }): boolean => {
      if (!result.ok && result.code === "AUTH_REQUIRED" && result.redirectTo) {
        navigate(result.redirectTo);
        return true;
      }
      return false;
    },
    [navigate]
  );
}
