/**
 * Public env used by the browser and by server code that calls the storefront API.
 * Mirrors legacy `abdulwahed-nextjs` naming.
 *
 * Important: `NEXT_PUBLIC_API_BASEURL` must include the API prefix, e.g.
 * `https://api.awahed.com/api/v1` (not `https://api.awahed.com` alone).
 */

export function getOptionalStorefrontApiBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_API_BASEURL?.replace(/\/+$/, "") ?? "";
  return base.length > 0 ? base : null;
}

export function getStorefrontApiBaseUrl(): string {
  const base = getOptionalStorefrontApiBaseUrl();
  if (!base) {
    throw new Error("Missing NEXT_PUBLIC_API_BASEURL");
  }
  return base;
}

export function getImageBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_IMG_BASEURL?.replace(/\/+$/, "") ?? "";
  return base.length > 0 ? base : null;
}

export function getWebsiteUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_WEBSITE_URL?.replace(/\/+$/, "") ?? "";
  return url.length > 0 ? url : null;
}

/**
 * Base URL for the PDP JSON API (`GET /api/product?slug=…`, `GET /api/products`).
 * Defaults to `http://127.0.0.1:4002`. Override with `PDP_API_BASE`, `PDP_TEST_API_BASE`, or
 * `NEXT_PUBLIC_PDP_API_BASE` / `NEXT_PUBLIC_PDP_TEST_API_BASE`.
 */
export function getPdpApiBaseUrl(): string {
  const raw =
    process.env.PDP_API_BASE?.trim() ||
    process.env.PDP_TEST_API_BASE?.trim() ||
    process.env.NEXT_PUBLIC_PDP_API_BASE?.trim() ||
    process.env.NEXT_PUBLIC_PDP_TEST_API_BASE?.trim() ||
    "http://127.0.0.1:4002";
  return raw.replace(/\/+$/, "");
}

/** @deprecated Use {@link getPdpApiBaseUrl} */
export function getPdpTestApiBaseUrl(): string {
  return getPdpApiBaseUrl();
}

/**
 * Magento print-invoice host (legacy `NEXT_PUBLIC_INVOICE_BASEURL`).
 * Example: `https://www.abdulwahed.com` — path `/index/order/printorder` is appended by {@link buildPrintOrderInvoiceUrl}.
 */
export function getOptionalInvoiceBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_INVOICE_BASEURL?.replace(/\/+$/, "") ?? "";
  return base.length > 0 ? base : null;
}

/** Legacy: `${base}/index/order/printorder?customer_id=&order_id=` (order_id = Magento entity id). */
export function buildPrintOrderInvoiceUrl(customerId: string, orderEntityId: string): string | null {
  const base = getOptionalInvoiceBaseUrl();
  const cid = customerId.trim();
  const oid = orderEntityId.trim();
  if (!base || !cid || !oid) return null;
  const q = new URLSearchParams({ customer_id: cid, order_id: oid });
  return `${base}/index/order/printorder?${q.toString()}`;
}

/** Legacy `NEXT_PUBLIC_HANDSHAKE_MAX_AGE` (seconds), default ~29 days. */
export function getHandshakeMaxAgeSeconds(): number {
  const raw = process.env.NEXT_PUBLIC_HANDSHAKE_MAX_AGE;
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return 2505600;
}
