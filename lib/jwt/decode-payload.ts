/**
 * Decode JWT **payload** without verifying the signature (same idea as legacy
 * `decodeJwt` in `abdulwahed-nextjs/src/utils/global/index.js`). Safe for reading
 * `exp` / `storeName` for cookie lifetime and locale checks — not for authz decisions.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;

  const base64Url = parts[1];
  if (!base64Url) return null;

  const padded = base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");

  try {
    const json =
      typeof atob === "function"
        ? atob(base64)
        : Buffer.from(base64Url, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getJwtExpiryUnixSeconds(token: string): number | null {
  const payload = decodeJwtPayload(token);
  const exp = payload?.exp;
  return typeof exp === "number" && Number.isFinite(exp) ? exp : null;
}

export function getJwtStoreName(token: string): string | null {
  const payload = decodeJwtPayload(token);
  const storeName = payload?.storeName;
  return typeof storeName === "string" ? storeName : null;
}
