"use server";

import { cookies } from "next/headers";

import {
  addItemToCart,
  applyCartCoupon,
  createCart,
  deleteCartCoupon,
  deleteCartItem,
  getCartDetails,
  updateCartItem,
} from "@/lib/api/cart";
import {
  extractStorefrontErrorMessage,
  extractStorefrontMutationError,
  extractStorefrontSuccessMessage,
  isStorefrontMutationSuccess,
} from "@/lib/api/storefront-error";
import { mapCartResponse } from "@/lib/cart/map-cart-response";
import { sumCartItemQty } from "@/lib/cart/cart-item-count";
import type { CartViewModel } from "@/lib/cart/types";
import {
  extractQuoteIdFromAddItemBody,
  extractQuoteIdFromCreateCartBody,
} from "@/lib/api/cart-parse";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  QUOTE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";

export type CartActionResult =
  | {
      ok: true;
      quoteId: string;
      itemCount: number | null;
      message?: string;
    }
  | { ok: false; code: string; detail?: unknown };

async function ensureGuestQuoteId(
  handshake: string,
  existingQuote: string | undefined,
  mage: string | undefined
): Promise<{ ok: true; quoteId: string } | { ok: false; code: string; detail?: unknown }> {
  if (existingQuote) return { ok: true, quoteId: existingQuote };

  const created = await createCart({ handshake, mage });
  if (!created.ok) {
    return { ok: false, code: "CREATE_CART_FAILED", detail: created.body };
  }

  const quoteId = extractQuoteIdFromCreateCartBody(created.body);
  if (!quoteId) {
    return { ok: false, code: "CREATE_CART_NO_QUOTE_ID", detail: created.body };
  }

  const jar = await cookies();
  jar.set(STOREFRONT_SESSION_COOKIES.quote, quoteId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
  });

  return { ok: true, quoteId };
}

/**
 * Guest (or logged-in) add to cart — legacy `handleAddItemToCart` flow without checkout.
 */
export async function addToCartAction(
  sku: string,
  qty = 1
): Promise<CartActionResult> {
  const trimmedSku = sku.trim();
  if (!trimmedSku) return { ok: false, code: "INVALID_SKU" };

  const session = await readStorefrontSession();
  if (!session.handshake) {
    return { ok: false, code: "NO_HANDSHAKE" };
  }

  const quoteResult = await ensureGuestQuoteId(
    session.handshake,
    session.quote,
    session.mage
  );
  if (!quoteResult.ok) return quoteResult;

  let quoteId = quoteResult.quoteId;

  const added = await addItemToCart(
    {
      handshake: session.handshake,
      quote: quoteId,
      mage: session.mage,
    },
    { sku: trimmedSku, qty, quoteId }
  );

  if (!added.ok) {
    return { ok: false, code: "ADD_ITEM_FAILED", detail: added.body };
  }

  const body = added.body;
  const record =
    body && typeof body === "object" ? (body as Record<string, unknown>) : null;

  if (record?.error) {
    return { ok: false, code: "ADD_ITEM_FAILED", detail: body };
  }

  const newQuoteId = extractQuoteIdFromAddItemBody(body);
  if (newQuoteId && newQuoteId !== quoteId) {
    quoteId = newQuoteId;
    const jar = await cookies();
    jar.set(STOREFRONT_SESSION_COOKIES.quote, quoteId, {
      path: DEFAULT_SESSION_COOKIE_PATH,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
    });
  }

  const cart = await getCartDetails({
    handshake: session.handshake,
    quote: quoteId,
    mage: session.mage,
  });

  const mapped = cart.ok ? mapCartResponse(cart.body) : null;
  const itemCount = mapped ? sumCartItemQty(mapped.items) : null;
  const message =
    record?.message && typeof record.message === "string" ? record.message : undefined;

  return { ok: true, quoteId, itemCount, message };
}

export type GetCartActionResult =
  | { ok: true; quoteId: string; cart: CartViewModel; itemCount: number; message?: string }
  | { ok: false; code: string; message?: string; detail?: unknown };

async function fetchMappedCart(
  session: Awaited<ReturnType<typeof readStorefrontSession>>
): Promise<GetCartActionResult> {
  if (!session.handshake || !session.quote) {
    return { ok: false, code: "NO_SESSION" };
  }

  const cart = await getCartDetails({
    handshake: session.handshake,
    quote: session.quote,
    mage: session.mage,
  });

  if (!cart.ok) {
    return {
      ok: false,
      code: "GET_CART_FAILED",
      message: extractStorefrontErrorMessage(cart.body) ?? undefined,
      detail: cart.body,
    };
  }

  const mapped = mapCartResponse(cart.body);
  if (!mapped) return { ok: false, code: "CART_PARSE_FAILED", detail: cart.body };

  return {
    ok: true,
    quoteId: session.quote,
    cart: mapped,
    itemCount: sumCartItemQty(mapped.items),
  };
}

export async function getCartAction(): Promise<GetCartActionResult> {
  const session = await readStorefrontSession();
  if (!session.handshake) return { ok: false, code: "NO_HANDSHAKE" };
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };
  return fetchMappedCart(session);
}

export async function applyCouponAction(code: string): Promise<GetCartActionResult> {
  const trimmed = code.trim();
  if (!trimmed) {
    return { ok: false, code: "INVALID_COUPON", message: "Enter a coupon code." };
  }

  const session = await readStorefrontSession();
  if (!session.handshake || !session.quote) {
    return { ok: false, code: "NO_SESSION", message: "Your cart session expired. Refresh and try again." };
  }

  const auth = {
    handshake: session.handshake,
    quote: session.quote,
    mage: session.mage,
  };

  const applied = await applyCartCoupon(auth, trimmed);
  if (!applied.ok) {
    return {
      ok: false,
      code: "APPLY_COUPON_FAILED",
      message: extractStorefrontMutationError(applied.body) ?? "Could not apply this coupon.",
      detail: applied.body,
    };
  }

  const applyError = extractStorefrontMutationError(applied.body);
  if (applyError && !isStorefrontMutationSuccess(applied.body)) {
    return { ok: false, code: "APPLY_COUPON_FAILED", message: applyError, detail: applied.body };
  }

  const refreshed = await fetchMappedCart(session);
  if (!refreshed.ok) return refreshed;

  const cartWithCoupon =
    refreshed.cart.couponCode
      ? refreshed.cart
      : {
          ...refreshed.cart,
          couponCode: trimmed.toUpperCase(),
        };

  return {
    ...refreshed,
    cart: cartWithCoupon,
    message: extractStorefrontSuccessMessage(applied.body) ?? "Coupon applied successfully.",
  };
}

export async function removeCouponAction(): Promise<GetCartActionResult> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.quote) {
    return { ok: false, code: "NO_SESSION" };
  }

  const removed = await deleteCartCoupon({
    handshake: session.handshake,
    quote: session.quote,
    mage: session.mage,
  });

  if (!removed.ok) {
    return {
      ok: false,
      code: "REMOVE_COUPON_FAILED",
      message: extractStorefrontErrorMessage(removed.body) ?? "Could not remove coupon.",
      detail: removed.body,
    };
  }

  const refreshed = await fetchMappedCart(session);
  if (!refreshed.ok) return refreshed;

  return {
    ...refreshed,
    message: extractStorefrontSuccessMessage(removed.body) ?? "Coupon removed.",
  };
}

/** Lightweight cart badge for header / nav (sum of line qty). */
export async function getCartBadgeAction(): Promise<{ count: number }> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.quote) {
    return { count: 0 };
  }

  const cart = await getCartDetails({
    handshake: session.handshake,
    quote: session.quote,
    mage: session.mage,
  });

  if (!cart.ok) return { count: 0 };

  const mapped = mapCartResponse(cart.body);
  if (!mapped) return { count: 0 };

  return { count: sumCartItemQty(mapped.items) };
}

export async function updateCartItemAction(
  itemId: number | string,
  qty: number
): Promise<GetCartActionResult> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.quote) {
    return { ok: false, code: "NO_SESSION" };
  }

  const updated = await updateCartItem(
    {
      handshake: session.handshake,
      quote: session.quote,
      mage: session.mage,
    },
    { itemId, qty }
  );

  if (!updated.ok) return { ok: false, code: "UPDATE_FAILED", detail: updated.body };

  return fetchMappedCart(session);
}

export async function removeCartItemAction(
  itemId: number | string
): Promise<GetCartActionResult> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.quote) {
    return { ok: false, code: "NO_SESSION" };
  }

  const removed = await deleteCartItem(
    {
      handshake: session.handshake,
      quote: session.quote,
      mage: session.mage,
    },
    { itemId }
  );

  if (!removed.ok) return { ok: false, code: "REMOVE_FAILED", detail: removed.body };

  return fetchMappedCart(session);
}

export async function createGuestCartAction(): Promise<
  { ok: true; quoteId: string } | { ok: false; code: string; detail?: unknown }
> {
  const session = await readStorefrontSession();
  if (!session.handshake) return { ok: false, code: "NO_HANDSHAKE" };

  return ensureGuestQuoteId(session.handshake, session.quote, session.mage);
}
