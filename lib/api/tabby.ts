import { getStorefrontApiBaseUrl } from "@/lib/env/public";

type TabbyApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseTabbyResponse(res: Response): Promise<TabbyApiResult> {
  let body: unknown = null;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) return { ok: false, status: res.status, body };
  return { ok: true, status: res.status, body };
}

/** Legacy `tabbyCheckout` — `POST /tabby/checkout` on the storefront API. */
export async function postTabbyCheckout(
  handshake: string,
  payload: unknown
): Promise<TabbyApiResult> {
  const token = process.env.NEXT_PUBLIC_TABBY_TOKEN;
  if (!token) {
    return {
      ok: false,
      status: 500,
      body: { message: "NEXT_PUBLIC_TABBY_TOKEN is not configured" },
    };
  }

  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/tabby/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
      tabbypublickey: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  return parseTabbyResponse(res);
}
