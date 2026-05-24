import "server-only";

import { cache } from "react";

import {
  buildCategoryNavigationFromApi,
  CATEGORY_TREE_ROOT_MAGENTO_ID,
} from "@/lib/catalog/build-category-nav";
import { fetchCategories } from "@/lib/catalog/categories-api";
import {
  buildFallbackNavigation,
  type CategoryNavigation,
} from "@/lib/catalog/category-tree";

/**
 * Category catalog from `GET /api/categories` (flat list → tree).
 *
 * Used for: header mega/mobile menu, homepage hrefs, `/category/[slug]` PLP routes.
 *
 * **TODO — Top navigation:** Replace with a dedicated top-nav API when ready
 * (categories, brands, deals, custom links). Swap the fetch in layout + this module only.
 */
export const getCategoryCatalog = cache(async (locale: string): Promise<CategoryNavigation> => {
  try {
    const categories = await fetchCategories(locale);
    if (categories.length === 0) {
      return buildFallbackNavigation();
    }

    return {
      rootMagentoId: CATEGORY_TREE_ROOT_MAGENTO_ID,
      sections: buildCategoryNavigationFromApi(categories),
    };
  } catch (error) {
    console.warn("[categories] API unavailable, using static fallback catalog", error);
    return buildFallbackNavigation();
  }
});

/** @deprecated Use {@link getCategoryCatalog} — not for top navigation. */
export const getCategoryNavigation = getCategoryCatalog;
