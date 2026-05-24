/**
 * Auth redirect helpers — always use **locale-agnostic** paths (`/account`, not `/en/account`).
 * Let `next-intl` `redirect()` (RSC) or `useRouter()` (client) add the `/en` | `/ar` prefix.
 */

import { normalizePostLoginPath } from "@/lib/auth/post-login-redirect";

export { normalizePostLoginPath };

/** `returnUrl` query value for links to `/login`. */
export function buildLoginHref(returnPath?: string): string {
  const path = normalizePostLoginPath(returnPath);
  return `/login?returnUrl=${encodeURIComponent(path)}`;
}

export type AuthRedirectResult = { ok: true; redirectTo: string } | { ok: false; message?: string };

export function authRedirectSuccess(returnPath?: string): AuthRedirectResult {
  return { ok: true, redirectTo: normalizePostLoginPath(returnPath) };
}
