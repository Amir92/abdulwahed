/**
 * Stable Magento category ids for homepage / promo tiles.
 * Slugs are resolved at runtime from `GET /api/categories` (`slug` + `magento_id`).
 */
export const CategoryMagentoId = {
  photography: 1173,
  personalCare: 1204,
  phonesPersonalAudio: 1205,
  smallAppliances: 1206,
  gaming: 1203,
  coffeeMakersGrinders: 1218,
  floorCare: 1220,
  lighting: 1181,
  allCameras: 1178,
  tvEntertainment: 1207,
} as const;

export type CategoryHrefKey = keyof typeof CategoryMagentoId;

export type CategoryHrefs = Record<CategoryHrefKey, string>;
