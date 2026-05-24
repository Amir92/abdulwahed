import type { NextRequest } from "next/server";
import type { NextResponse } from "next/server";

import { fetchRestoredQuoteIdAfterFailedPayment } from "@/lib/checkout/failed-payment-return";
import {
  clearQuoteBeforeRestore,
  dedupeCartLinesBySku,
} from "@/lib/checkout/dedupe-cart-lines";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  GATEWAY_RESTORED_ORDER_COOKIE,
  QUOTE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";

/**
 * Restore cart once after failed/cancelled gateway payment.
 * 1. Clear stale quote (may still hold lines after createOrder)
 * 2. POST /cart/active
 * 3. Remove duplicate SKU lines if the API merged twice
 */
export async function applyGatewayCartRestoreToResponse(
  request: NextRequest,
  response: NextResponse,
  handshake: string,
  orderId: string
): Promise<void> {
  if (request.cookies.get(GATEWAY_RESTORED_ORDER_COOKIE)?.value === orderId) {
    return;
  }

  const staleQuote = request.cookies.get(STOREFRONT_SESSION_COOKIES.quote)?.value;
  const mage = request.cookies.get(STOREFRONT_SESSION_COOKIES.mage)?.value;

  response.cookies.set(GATEWAY_RESTORED_ORDER_COOKIE, orderId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 60 * 60,
  });
  response.cookies.delete(STOREFRONT_SESSION_COOKIES.quote);

  await clearQuoteBeforeRestore(handshake, staleQuote);

  const quoteId = await fetchRestoredQuoteIdAfterFailedPayment(
    handshake,
    orderId,
    mage
  );
  if (!quoteId) {
    response.cookies.delete(GATEWAY_RESTORED_ORDER_COOKIE);
    return;
  }

  if (mage) {
    await dedupeCartLinesBySku({ handshake, mage, quote: quoteId });
  }

  response.cookies.set(STOREFRONT_SESSION_COOKIES.quote, quoteId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
  });
}
