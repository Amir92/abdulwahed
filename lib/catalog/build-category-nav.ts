import type { ApiCategory } from "@/lib/catalog/categories-api";
import { buildCategoryHref } from "@/lib/catalog/category-tree";
import type { NavCategoryNode } from "@/lib/catalog/category-tree";

/** Magento id of the v2 catalog root (`category-v2-1171`). */
export const CATEGORY_TREE_ROOT_MAGENTO_ID = 1171;

function sortByName(a: ApiCategory, b: ApiCategory) {
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}

function buildNodes(categories: ApiCategory[], parentMagentoId: number): NavCategoryNode[] {
  const children = categories
    .filter((c) => c.parent_id === parentMagentoId)
    .sort(sortByName);

  return children.map((cat) => ({
    id: cat.slug,
    nameEn: cat.name,
    slugPath: cat.slug,
    magentoId: cat.magento_id,
    href: buildCategoryHref(cat.slug),
    children: buildNodes(categories, cat.magento_id),
  }));
}

/** Builds nested catalog tree (for PLP subcategory lists — not top navigation). */
export function buildCategoryNavigationFromApi(categories: ApiCategory[]): NavCategoryNode[] {
  return buildNodes(categories, CATEGORY_TREE_ROOT_MAGENTO_ID);
}

/** Finds a node by its single API slug (e.g. `coffee-makers-grinders-1218`). */
export function findCategoryBySlug(
  sections: NavCategoryNode[],
  slug: string
): NavCategoryNode | null {
  for (const node of sections) {
    if (node.slugPath === slug) return node;
    const found = findCategoryBySlug(node.children, slug);
    if (found) return found;
  }
  return null;
}

/** @deprecated Use {@link findCategoryBySlug} */
export const findCategoryBySlugPath = findCategoryBySlug;
