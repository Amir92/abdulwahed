import rawTree from "@/data/v2-category-tree-enriched.json";

import { CATEGORY_TREE_ROOT_MAGENTO_ID } from "@/lib/catalog/build-category-nav";
import { CategoryMagentoId } from "@/lib/catalog/category-hrefs-types";
import type { AppLocale } from "@/i18n/routing";

/** Raw node shape from `v2-category-tree-enriched.json` (fallback only). */
type RawCategoryNode = {
  name_en?: string;
  name_ar?: string;
  source?: string;
  children?: RawCategoryNode[];
};

type RawCategoryTree = {
  root_magento_id?: number;
  root_name?: string;
  l1_sections: RawCategoryNode[];
};

export type NavCategoryNode = {
  id: string;
  nameEn: string;
  nameAr?: string;
  slugPath: string;
  href: string;
  magentoId?: number;
  children: NavCategoryNode[];
};

export type CategoryNavigation = {
  rootMagentoId: number;
  sections: NavCategoryNode[];
};

export function slugifyCategoryName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * PLP path from a single API slug (e.g. `personal-care-1204`).
 * Photography L1 maps to the existing `/cameras` hub.
 */
export function buildCategoryHref(slug: string): string {
  const single = slug.split("/").filter(Boolean).pop() ?? slug;

  if (
    single === `photography-${CategoryMagentoId.photography}` ||
    single === "photography" ||
    single.startsWith("photography-")
  ) {
    return "/cameras";
  }

  return `/category/${single}`;
}

function resolveName(node: RawCategoryNode): string {
  const en = node.name_en?.trim();
  if (en) return en;
  const ar = node.name_ar?.trim();
  if (ar) return ar;
  return "Category";
}

function normalizeFallbackNode(node: RawCategoryNode): NavCategoryNode {
  const nameEn = resolveName(node);
  const slug = slugifyCategoryName(nameEn);

  return {
    id: slug,
    nameEn,
    nameAr: node.name_ar?.trim() || undefined,
    slugPath: slug,
    href: buildCategoryHref(slug),
    children: (node.children ?? []).map((child) => normalizeFallbackNode(child)),
  };
}

const parsed = rawTree as RawCategoryTree;

export function buildFallbackNavigation(): CategoryNavigation {
  return {
    rootMagentoId: parsed.root_magento_id ?? CATEGORY_TREE_ROOT_MAGENTO_ID,
    sections: parsed.l1_sections.map((section) => normalizeFallbackNode(section)),
  };
}

const fallbackNavigation = buildFallbackNavigation();

/**
 * Static fallback when the categories API is unavailable.
 * Live nav comes from {@link getCategoryCatalog} via `CategoryNavigationProvider`.
 */
export const categoryNavigation: CategoryNavigation = fallbackNavigation;

export function getCategoryLabel(node: NavCategoryNode, locale: AppLocale): string {
  if (locale === "ar" && node.nameAr) return node.nameAr;
  return node.nameEn;
}

export function getL1Sections(
  navigation: CategoryNavigation,
  locale: AppLocale
): { id: string; label: string; href: string; node: NavCategoryNode }[] {
  return navigation.sections.map((section) => ({
    id: section.id,
    label: getCategoryLabel(section, locale),
    href: section.href,
    node: section,
  }));
}

/** Flat L1 names for search category filter. */
export function getSearchFilterCategories(navigation: CategoryNavigation, locale: AppLocale): string[] {
  const allLabel = locale === "ar" ? "جميع الفئات" : "All Categories";
  return [allLabel, ...getL1Sections(navigation, locale).map((s) => s.label)];
}

export function getAllCategoriesLabel(locale: AppLocale): string {
  return locale === "ar" ? "جميع الفئات" : "All Categories";
}

