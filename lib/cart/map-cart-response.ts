import { getImageBaseUrl } from "@/lib/env/public";

import { extractCouponCode, extractCouponDiscount } from "@/lib/cart/coupon-totals";
import { priceFormattedObject, validatePrice } from "@/lib/cart/prices";
import type { CartLineItem, CartTotalsLine, CartViewModel } from "@/lib/cart/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Unwrap legacy shapes: `data.data`, `data`, or root cart object. */
export function unwrapCartPayload(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;

  const data = asRecord(root.data);
  if (data) {
    const nested = asRecord(data.data);
    if (nested?.items) return nested;
    if (data.items) return data;
  }

  if (root.items) return root;
  return data ?? root;
}

function mapLineItem(raw: unknown): CartLineItem | null {
  const item = asRecord(raw);
  if (!item) return null;

  const itemId = item.item_id ?? item.itemId;
  if (itemId == null) return null;

  const ext = asRecord(item.extension_attributes);
  const qty = Number(item.qty) || 1;
  const prices = validatePrice(priceFormattedObject(item));

  const imgBase = getImageBaseUrl() ?? "";
  const productImage = ext?.product_image ? String(ext.product_image) : "";
  const imageUrl = productImage
    ? `${imgBase}/catalog/product${productImage}`
    : "/placeholder.svg";

  const urlKey = ext?.url_key ? String(ext.url_key) : undefined;

  return {
    itemId: typeof itemId === "number" ? itemId : String(itemId),
    name: String(item.name ?? "Product"),
    sku: String(ext?.product_sku ?? item.sku ?? ""),
    qty,
    imageUrl,
    productUrl: urlKey ? `/product/${urlKey}` : undefined,
    price: prices.unitPrice,
    originalPrice:
      prices.originalPrice > prices.unitPrice ? prices.originalPrice : undefined,
    brandName: ext?.brand_name ? String(ext.brand_name) : undefined,
  };
}

function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
}

function segmentValue(
  segments: CartTotalsLine[],
  codes: string[]
): number | undefined {
  const seg = segments.find((s) => s.code && codes.includes(s.code));
  if (!seg) return undefined;
  return Math.abs(seg.value);
}

function mapTotalSegments(cart: Record<string, unknown>): CartTotalsLine[] {
  const segments = cart.total_segments;
  if (!Array.isArray(segments)) return [];

  const lines: CartTotalsLine[] = [];
  for (const row of segments) {
    const seg = asRecord(row);
    if (!seg || seg.area === "footer") continue;
    const value = parseAmount(seg.value);
    if (value === 0) continue;
    lines.push({
      code: seg.code ? String(seg.code) : undefined,
      title: String(seg.title ?? seg.code ?? "Total"),
      value,
    });
  }
  return lines;
}

export function mapCartResponse(body: unknown): CartViewModel | null {
  const cart = unwrapCartPayload(body);
  if (!cart) return null;

  const itemsRaw = cart.items;
  const items = Array.isArray(itemsRaw)
    ? itemsRaw.map(mapLineItem).filter((i): i is CartLineItem => i != null)
    : [];

  const currency = String(cart.base_currency_code ?? cart.quote_currency_code ?? "SAR");
  const grandTotal = parseAmount(cart.base_grand_total ?? cart.grand_total);
  const subtotal = parseAmount(cart.base_subtotal ?? cart.subtotal) || items.reduce(
    (sum, i) => sum + i.price * i.qty,
    0
  );

  const totalSegments = mapTotalSegments(cart);
  const couponCode = extractCouponCode(cart);
  const couponDiscount = extractCouponDiscount(cart, totalSegments);

  const shippingAmount = segmentValue(totalSegments, [
    "shipping",
    "flatrate",
    "freeshipping",
    "amstorepickup",
  ]);

  return {
    items,
    currency,
    subtotal,
    grandTotal: grandTotal || subtotal,
    totalSegments,
    couponCode,
    couponDiscount: couponDiscount > 0 ? couponDiscount : undefined,
    shippingAmount,
  };
}
