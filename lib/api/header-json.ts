import "server-only";

import { getStorefrontApiBaseUrl } from "@/lib/env/public";

/**
 * Legacy `getHeaderJson` — navigation / mega-menu payload.
 * `GET /json/header` with `Authorization: Bearer <handshake>`.
 */
export async function fetchHeaderJson(handshake: string): Promise<Response> {
  const base = getStorefrontApiBaseUrl();
  return fetch(`${base}/json/header`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${handshake}`,
    },
    cache: "no-store",
  });
}
