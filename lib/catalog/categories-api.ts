import "server-only";

import { getPdpApiBaseUrl } from "@/lib/env/public";

/** Flat category row from `GET /api/categories`. */
export type ApiCategory = {
  slug: string;
  name: string;
  magento_id: number;
  parent_id: number;
};

export type CategoriesApiResponse = {
  categories?: ApiCategory[];
};

export function categoriesCacheTag(locale: string) {
  return `categories:${locale}`;
}

/**
 * Flat category list for slug → PLP mapping and catalog lookups.
 * Same host as PDP API (`PDP_API_BASE`, default `http://127.0.0.1:4002`).
 *
 * **Not used for header / mega-menu top navigation.** Top nav will come from a
 * separate endpoint (categories, brands, deals, etc.) — see
 * `lib/catalog/get-category-catalog.ts`.
 *
 * Cached indefinitely until `POST /api/revalidate/categories` invalidates the tag.
 */
export async function fetchCategories(locale: string): Promise<ApiCategory[]> {
  const base = getPdpApiBaseUrl();
  const res = await fetch(`${base}/api/categories`, {
    headers: { "Accept-Language": locale },
    cache: "force-cache",
    next: {
      revalidate: false,
      tags: [categoriesCacheTag(locale)],
    },
  });

  if (!res.ok) {
    throw new Error(`Categories API failed (${res.status}) for locale=${locale}`);
  }

  const body = (await res.json()) as CategoriesApiResponse;
  return body.categories ?? [];
}
