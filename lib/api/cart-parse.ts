import { unwrapCartPayload } from "@/lib/cart/map-cart-response";

export function extractQuoteIdFromCreateCartBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const cartId = record.cart_id ?? record.cartId;
  if (typeof cartId === "string" && cartId.length > 0) return cartId;
  if (typeof cartId === "number") return String(cartId);

  const nested = record.data;
  if (nested && typeof nested === "object") {
    const d = nested as Record<string, unknown>;
    const nestedId = d.cart_id ?? d.cartId;
    if (typeof nestedId === "string" && nestedId.length > 0) return nestedId;
    if (typeof nestedId === "number") return String(nestedId);
  }

  return null;
}

export function extractQuoteIdFromAddItemBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const quoteId = record.quoteId ?? record.quote_id;
  if (typeof quoteId === "string" && quoteId.length > 0) return quoteId;
  if (typeof quoteId === "number") return String(quoteId);
  return null;
}

export function extractCartItemsCount(body: unknown): number | null {
  const cart = unwrapCartPayload(body);
  if (!cart) return null;
  const items = cart.items;
  return Array.isArray(items) ? items.length : null;
}
