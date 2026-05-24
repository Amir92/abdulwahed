import "server-only";

import { cache } from "react";

import type { CategoryHrefs, CategoryHrefKey } from "@/lib/catalog/category-hrefs-types";
import { CategoryMagentoId } from "@/lib/catalog/category-hrefs-types";
import { fetchCategories } from "@/lib/catalog/categories-api";
import { buildCategoryHref } from "@/lib/catalog/category-tree";

/** Last-resort slugs if the API is unreachable during build or dev. */
const FALLBACK_SLUGS: CategoryHrefs = {
  photography: "photography-1173",
  personalCare: "personal-care-1204",
  phonesPersonalAudio: "phones-personal-audio-1205",
  smallAppliances: "small-appliances-1206",
  gaming: "gaming-1203",
  coffeeMakersGrinders: "coffee-makers-grinders-1218",
  floorCare: "floor-care-1220",
  lighting: "lighting-1181",
  allCameras: "all-cameras-1178",
};

function resolveHref(
  byMagentoId: Map<number, { slug: string }>,
  key: CategoryHrefKey
): string {
  const magentoId = CategoryMagentoId[key];
  const fromApi = byMagentoId.get(magentoId);
  const slug = fromApi?.slug ?? FALLBACK_SLUGS[key];
  return buildCategoryHref(slug);
}

/**
 * Homepage / promo category links using each row's `slug` from `GET /api/categories`.
 * Cached indefinitely (same fetch tags as {@link fetchCategories}).
 */
export const getCategoryHrefs = cache(async (locale: string): Promise<CategoryHrefs> => {
  try {
    const categories = await fetchCategories(locale);
    const byMagentoId = new Map(categories.map((c) => [c.magento_id, c]));

    return {
      photography: resolveHref(byMagentoId, "photography"),
      personalCare: resolveHref(byMagentoId, "personalCare"),
      phonesPersonalAudio: resolveHref(byMagentoId, "phonesPersonalAudio"),
      smallAppliances: resolveHref(byMagentoId, "smallAppliances"),
      gaming: resolveHref(byMagentoId, "gaming"),
      coffeeMakersGrinders: resolveHref(byMagentoId, "coffeeMakersGrinders"),
      floorCare: resolveHref(byMagentoId, "floorCare"),
      lighting: resolveHref(byMagentoId, "lighting"),
      allCameras: resolveHref(byMagentoId, "allCameras"),
    };
  } catch (error) {
    console.warn("[categories] API unavailable for hrefs, using fallback slugs", error);
    return Object.fromEntries(
      (Object.keys(FALLBACK_SLUGS) as CategoryHrefKey[]).map((key) => [
        key,
        buildCategoryHref(FALLBACK_SLUGS[key]),
      ])
    ) as CategoryHrefs;
  }
});
