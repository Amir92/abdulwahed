import "server-only";

import type { TestApiProduct } from "@/lib/pdp/test-product-api";
import { getPdpApiBaseUrl } from "@/lib/env/public";

export type PdpProductIndexEntry = {
  slug: string;
  sku: string;
  external_id: string;
};

export function pdpIndexCacheTag(locale: string) {
  return `pdp:index:${locale}`;
}

export function pdpDocumentCacheTag(locale: string, slug: string) {
  return `pdp:${locale}:${slug}`;
}

export function pdpSkuCacheTag(sku: string) {
  return `product:${sku}`;
}

/** `GET /api/products` — used by `generateStaticParams` and catalog sync. */
export async function fetchPdpProductIndex(locale: string): Promise<PdpProductIndexEntry[]> {
  const base = getPdpApiBaseUrl();
  const res = await fetch(`${base}/api/products`, {
    headers: { "Accept-Language": locale },
    cache: "force-cache",
    next: {
      revalidate: false,
      tags: [pdpIndexCacheTag(locale)],
    },
  });

  if (!res.ok) {
    throw new Error(`PDP product index failed (${res.status}) for locale=${locale}`);
  }

  const body = (await res.json()) as { products?: PdpProductIndexEntry[] };
  return body.products ?? [];
}

/** `GET /api/product?slug=` — indefinite cache until tag revalidation. */
export async function fetchPdpProductBySlug(
  slug: string,
  locale: string
): Promise<{ ok: true; data: TestApiProduct } | { ok: false; status: number; body: string }> {
  const trimmed = slug.trim();
  if (!trimmed) {
    return { ok: false, status: 400, body: "missing slug" };
  }

  const base = getPdpApiBaseUrl();
  const url = `${base}/api/product?slug=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url, {
    headers: { "Accept-Language": locale },
    cache: "force-cache",
    next: {
      revalidate: false,
      tags: [pdpDocumentCacheTag(locale, trimmed)],
    },
  });

  const text = await res.text();
  if (!res.ok) {
    return { ok: false, status: res.status, body: text.slice(0, 2000) };
  }

  try {
    const data = JSON.parse(text) as TestApiProduct;
    return { ok: true, data };
  } catch {
    return { ok: false, status: res.status, body: text.slice(0, 2000) };
  }
}
