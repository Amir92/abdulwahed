import { getStorefrontApiBaseUrl } from "@/lib/env/public";

type TamaraApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseTamaraResponse(res: Response): Promise<TamaraApiResult> {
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

/** Legacy `getTamaraBootstrap` — optional PDP/widget config. */
export async function getTamaraBootstrap(handshake: string): Promise<TamaraApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/cart/tamaraBootstrap`, {
    method: "GET",
    headers: { Authorization: `Bearer ${handshake}` },
    cache: "no-store",
  });
  return parseTamaraResponse(res);
}

/** After `createOrder` with `tamara_pay_by_instalments_4` — legacy `getTamaraOrderSettings`. */
export async function getTamaraOrderSettings(
  handshake: string,
  orderId: string
): Promise<TamaraApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(
    `${base}/tamara/get-order-settings/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${handshake}` },
      cache: "no-store",
    }
  );
  return parseTamaraResponse(res);
}
