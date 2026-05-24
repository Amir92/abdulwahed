import type { CartTotalsLine } from "@/lib/cart/types";

function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
}

const COUPON_SEGMENT_CODES = new Set([
  "discount",
  "coupon",
  "aw_coupon",
  "mpreward",
  "reward",
  "customerbalance",
]);

function isCouponSegment(seg: CartTotalsLine): boolean {
  if (seg.code && COUPON_SEGMENT_CODES.has(seg.code)) return true;
  const title = seg.title.toLowerCase();
  return (
    title.includes("coupon") ||
    title.includes("discount") ||
    title.includes("promo") ||
    title.includes("reward")
  );
}

export function extractCouponCode(cart: Record<string, unknown>): string | null {
  const raw =
    cart.coupon_code ??
    cart.couponCode ??
    cart.applied_coupon_code ??
    cart.appliedCouponCode;

  if (raw == null) return null;
  const code = String(raw).trim();
  return code.length > 0 ? code : null;
}

/** Coupon/promo discount only — not catalog "was/now" savings on line items. */
export function extractCouponDiscount(
  cart: Record<string, unknown>,
  totalSegments: CartTotalsLine[]
): number {
  const couponSegments = totalSegments.filter(isCouponSegment);
  if (couponSegments.length > 0) {
    return couponSegments.reduce((sum, seg) => sum + Math.abs(seg.value), 0);
  }

  const couponCode = extractCouponCode(cart);
  if (!couponCode) return 0;

  const baseDiscount = Math.abs(
    parseAmount(cart.base_discount_amount ?? cart.discount_amount)
  );
  if (baseDiscount > 0) return baseDiscount;

  const subtotal = parseAmount(cart.base_subtotal ?? cart.subtotal);
  const grandTotal = parseAmount(cart.base_grand_total ?? cart.grand_total);
  const shipping = totalSegments
    .filter((s) => s.code && ["shipping", "flatrate", "freeshipping"].includes(s.code))
    .reduce((sum, s) => sum + Math.abs(s.value), 0);

  if (subtotal > 0 && grandTotal > 0) {
    const inferred = subtotal + shipping - grandTotal;
    if (inferred > 0.01) return Math.round(inferred * 100) / 100;
  }

  return 0;
}
