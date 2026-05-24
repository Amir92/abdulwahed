import { extractHandshakeTokenFromBody } from "@/lib/api/handshake-response";
import { getOptionalStorefrontApiBaseUrl, getStorefrontApiBaseUrl } from "@/lib/env/public";

export type PostHandshakeResult = {
  url: string;
  store: string;
  httpStatus: number;
  token: string | null;
  /** Short preview for dev diagnostics (never log full tokens in production UI). */
  bodyPreview: string;
  fetchError: string | null;
};

export async function postHandshake(store: string): Promise<PostHandshakeResult> {
  const base = getOptionalStorefrontApiBaseUrl() ?? getStorefrontApiBaseUrl();
  const url = `${base}/handshake`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store }),
      cache: "no-store",
    });

    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }

    const token = extractHandshakeTokenFromBody(body);

    return {
      url,
      store,
      httpStatus: res.status,
      token,
      bodyPreview: text.slice(0, 280),
      fetchError: null,
    };
  } catch (e) {
    return {
      url,
      store,
      httpStatus: 0,
      token: null,
      bodyPreview: "",
      fetchError: e instanceof Error ? e.message : "fetch failed",
    };
  }
}
