/**
 * Legacy storefront stores favourites in `localStorage` under key **`wishlist`**
 * as a JSON object: `{ [sku: string]: productPayload }`.
 * This module reads that shape so `/account/wishlist` matches abdulwahed-nextjs behaviour.
 */

export type WishlistPageItem = {
  id: string;
  sku: string;
  name: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  image: string;
  inStock: boolean;
  category: string;
};

export const WISHLIST_LOCAL_STORAGE_KEY = "wishlist";

function dispatchWishlistChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("awh-wishlist-changed"));
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function resolveImageUrl(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "/placeholder.svg";
  const path = raw.trim();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = process.env.NEXT_PUBLIC_IMG_BASEURL?.replace(/\/+$/, "") ?? "";
  if (base && path.startsWith("/")) return `${base}${path}`;
  return path.startsWith("/") ? path : "/placeholder.svg";
}

function extractImage(p: Record<string, unknown>): string {
  const direct = p.image ?? p.thumbnail;
  if (typeof direct === "string") return resolveImageUrl(direct);

  const media = asRecord(p._media_);
  const images = media?.image;
  if (Array.isArray(images) && images.length > 0) {
    const first = asRecord(images[0]);
    const img = first?.image ?? first?.url;
    if (typeof img === "string") return resolveImageUrl(img);
  }
  return "/placeholder.svg";
}

function extractPrices(p: Record<string, unknown>): { price: number; original: number } {
  const pt = p.prices_with_tax;
  if (pt && typeof pt === "object") {
    const o = pt as Record<string, unknown>;
    const final = Number(o.final_price ?? o.finalPrice ?? 0);
    const regular = Number(o.regular_price ?? o.regularPrice ?? o.normalPrice ?? o.base_price ?? 0);
    const price = Number.isFinite(final) && final > 0 ? final : regular;
    const original =
      Number.isFinite(regular) && regular > 0 ? regular : Number.isFinite(final) && final > 0 ? final : 0;
    return { price: price || original, original: original || price || 0 };
  }
  const price = Number(p.price ?? 0);
  const original = Number(p.originalPrice ?? p.original_price ?? price);
  return { price, original: original || price };
}

function extractName(p: Record<string, unknown>): string {
  const nameRaw = p.name;
  if (Array.isArray(nameRaw) && nameRaw[0] != null) return String(nameRaw[0]);
  if (typeof nameRaw === "string") return nameRaw;
  return "Product";
}

function extractStock(p: Record<string, unknown>): boolean {
  const stock = asRecord(p.stock);
  if (stock && "is_in_stock" in stock) {
    const v = stock.is_in_stock;
    if (v === false || v === "0" || v === 0) return false;
  }
  if (typeof p.in_stock === "boolean") return p.in_stock;
  return true;
}

export function normalizeWishlistProductPayload(raw: unknown, sku: string): WishlistPageItem | null {
  const p = asRecord(raw);
  if (!p || !sku) return null;

  /** Shape written by this app’s catalog cards ({@link toggleWishlistSkuInStorage}). */
  if (typeof p.name === "string" && typeof p.price === "number") {
    const img = typeof p.image === "string" ? resolveImageUrl(p.image) : "/placeholder.svg";
    const original = Number(p.originalPrice ?? p.original_price ?? p.price);
    const price = Number(p.price);
    return {
      id: sku,
      sku,
      name: p.name,
      price,
      originalPrice: original >= price ? original : price,
      rating: Number(p.rating ?? 0) || 0,
      reviews: Number(p.reviews ?? 0) || 0,
      image: img,
      inStock: p.inStock !== false && p.in_stock !== false,
      category: String(p.category ?? ""),
    };
  }

  const { price, original } = extractPrices(p);
  const category = String(p.category ?? p.category_name ?? "");

  return {
    id: sku,
    sku,
    name: extractName(p),
    price,
    originalPrice: original >= price ? original : price,
    rating: Number(p.rating ?? 0) || 0,
    reviews: Number(p.reviews ?? p.review_count ?? 0) || 0,
    image: extractImage(p),
    inStock: extractStock(p),
    category,
  };
}

function parseStoredObject(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw) as unknown;
    const o = asRecord(v);
    return o ?? {};
  } catch {
    return {};
  }
}

/** Client-only: read `localStorage.wishlist` and normalize entries. */
export function readWishlistItemsFromStorage(): WishlistPageItem[] {
  if (typeof window === "undefined") return [];
  const obj = parseStoredObject(window.localStorage.getItem(WISHLIST_LOCAL_STORAGE_KEY));
  const items: WishlistPageItem[] = [];
  for (const [sku, val] of Object.entries(obj)) {
    const row = normalizeWishlistProductPayload(val, sku);
    if (row) items.push(row);
  }
  return items;
}

export function removeWishlistSkusFromStorage(skus: string[]): void {
  if (typeof window === "undefined" || skus.length === 0) return;
  const obj = parseStoredObject(window.localStorage.getItem(WISHLIST_LOCAL_STORAGE_KEY));
  for (const s of skus) {
    delete obj[s];
  }
  window.localStorage.setItem(WISHLIST_LOCAL_STORAGE_KEY, JSON.stringify(obj));
  dispatchWishlistChanged();
}

export function isSkuWishlisted(sku: string): boolean {
  if (typeof window === "undefined" || !sku.trim()) return false;
  const obj = parseStoredObject(window.localStorage.getItem(WISHLIST_LOCAL_STORAGE_KEY));
  return Boolean(obj[sku]);
}

/** @returns `true` if sku is now in the list, `false` if removed. */
export function toggleWishlistSkuInStorage(
  sku: string,
  payload: Omit<WishlistPageItem, "id" | "sku">
): boolean {
  if (typeof window === "undefined" || !sku.trim()) return false;
  const key = sku.trim();
  const obj = parseStoredObject(window.localStorage.getItem(WISHLIST_LOCAL_STORAGE_KEY));
  if (obj[key]) {
    delete obj[key];
    window.localStorage.setItem(WISHLIST_LOCAL_STORAGE_KEY, JSON.stringify(obj));
    dispatchWishlistChanged();
    return false;
  }
  obj[key] = {
    name: payload.name,
    price: payload.price,
    originalPrice: payload.originalPrice,
    rating: payload.rating,
    reviews: payload.reviews,
    image: payload.image,
    inStock: payload.inStock,
    category: payload.category,
  };
  window.localStorage.setItem(WISHLIST_LOCAL_STORAGE_KEY, JSON.stringify(obj));
  dispatchWishlistChanged();
  return true;
}
