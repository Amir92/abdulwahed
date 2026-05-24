import "server-only";

import { buildLoginHref } from "@/lib/i18n/auth-navigation";
import { localizedRedirect } from "@/lib/i18n/safe-navigation";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export type CustomerSession = {
  handshake: string;
  mage: string;
  quote: string | undefined;
};

export type RequireCustomerActionResult =
  | { ok: true; session: CustomerSession }
  | { ok: false; code: "AUTH_REQUIRED"; redirectTo: string };

async function readCustomerSession(): Promise<CustomerSession | null> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) return null;
  return {
    handshake: session.handshake,
    mage: session.mage,
    quote: session.quote,
  };
}

/** Server Components only — uses `redirect()` (safe in RSC, not in client-called actions). */
export async function requireCustomerSession(returnPath: string): Promise<CustomerSession> {
  const session = await readCustomerSession();
  if (!session) {
    await localizedRedirect(buildLoginHref(returnPath));
    throw new Error("AUTH_REQUIRED");
  }
  return session;
}

/**
 * Server Actions — returns `redirectTo` for client navigation instead of throwing
 * `redirect()` (which can produce `/undefinedundefined` URLs without request locale).
 */
export async function requireCustomerSessionAction(
  returnPath: string
): Promise<RequireCustomerActionResult> {
  const session = await readCustomerSession();
  if (!session) {
    return { ok: false, code: "AUTH_REQUIRED", redirectTo: buildLoginHref(returnPath) };
  }
  return { ok: true, session };
}
