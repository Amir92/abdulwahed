import { clearCart, deleteCartItem, getCartDetails } from "@/lib/api/cart";
import type { StorefrontCartAuth } from "@/lib/api/cart-headers";
import { mapCartResponse } from "@/lib/cart/map-cart-response";

/**
 * After `POST /cart/active`, Magento may leave duplicate SKU lines on the quote.
 * Keep the first line per SKU and remove extras (failed-payment restore only).
 */
export async function dedupeCartLinesBySku(auth: StorefrontCartAuth): Promise<void> {
  const cartRes = await getCartDetails(auth);
  if (!cartRes.ok) return;

  const cart = mapCartResponse(cartRes.body);
  if (!cart?.items.length) return;

  const firstItemIdBySku = new Map<string, string | number>();

  for (const item of cart.items) {
    const skuKey = item.sku.trim() || item.name.trim();
    if (!skuKey) continue;

    if (!firstItemIdBySku.has(skuKey)) {
      firstItemIdBySku.set(skuKey, item.itemId);
      continue;
    }

    await deleteCartItem(auth, { itemId: item.itemId });
  }
}

export async function clearQuoteBeforeRestore(
  handshake: string,
  quote: string | undefined
): Promise<void> {
  if (!quote?.trim()) return;
  try {
    await clearCart(handshake, quote.trim());
  } catch {
    // Best-effort — restore may still succeed
  }
}
