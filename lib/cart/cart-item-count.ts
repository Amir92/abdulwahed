import type { CartLineItem } from "@/lib/cart/types";

/** Total units in cart (sum of line qty), for header / nav badges. */
export function sumCartItemQty(items: Pick<CartLineItem, "qty">[]): number {
  return items.reduce((total, item) => total + (Number(item.qty) || 0), 0);
}
