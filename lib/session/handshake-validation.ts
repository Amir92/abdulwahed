import { getHandshakeMaxAgeSeconds } from "@/lib/env/public";
import { decodeJwtPayload, getJwtExpiryUnixSeconds, getJwtStoreName } from "@/lib/jwt/decode-payload";

/**
 * Legacy `fetchHandshake` keeps the cookie when the JWT is not expired and
 * `decodeJwt(token)?.storeName` matches the active locale.
 */
export function isHandshakeValidForStore(token: string | undefined, store: string): boolean {
  if (!token) return false;
  if (!decodeJwtPayload(token)) return false;

  const exp = getJwtExpiryUnixSeconds(token);
  if (exp != null && exp * 1000 <= Date.now()) return false;

  const storeName = getJwtStoreName(token);
  if (storeName != null && storeName !== store) return false;

  return true;
}

/** When JWT has no `exp`, use legacy `NEXT_PUBLIC_HANDSHAKE_MAX_AGE`. */
export function fallbackHandshakeMaxAgeSeconds(): number {
  return getHandshakeMaxAgeSeconds();
}

export function handshakeCookieMaxAgeSeconds(token: string): number {
  const exp = getJwtExpiryUnixSeconds(token);
  if (exp == null) return fallbackHandshakeMaxAgeSeconds();
  const seconds = exp - Math.floor(Date.now() / 1000);
  return Math.max(60, seconds);
}
