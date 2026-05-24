import { cookies } from "next/headers";

import { clearQuoteBeforeRestore, dedupeCartLinesBySku } from "@/lib/checkout/dedupe-cart-lines";
import { fetchRestoredQuoteIdAfterFailedPayment } from "@/lib/checkout/failed-payment-return";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  GATEWAY_RESTORED_ORDER_COOKIE,
  PENDING_GATEWAY_ORDER_COOKIE,
  QUOTE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";

/** Tabby BNPL minimum in SAR (override via env). */
export function getTabbyMinimumOrderAmount(): number {
  const raw = process.env.NEXT_PUBLIC_TABBY_MIN_AMOUNT;
  const parsed = raw ? Number.parseFloat(raw) : Number.NaN;
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return 100;
}

export async function setPendingGatewayOrderCookie(orderId: string): Promise<void> {
  const jar = await cookies();
  jar.set(PENDING_GATEWAY_ORDER_COOKIE, orderId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 60 * 60 * 4,
  });
}

export async function clearPendingGatewayOrderCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(PENDING_GATEWAY_ORDER_COOKIE);
}

/** `POST /cart/active` + set `quote` cookie — server actions (checkout errors before redirect). */
export async function restoreQuoteFromGatewayOrder(
  handshake: string,
  orderId: string,
  mage?: string
): Promise<boolean> {
  const jar = await cookies();
  if (jar.get(GATEWAY_RESTORED_ORDER_COOKIE)?.value === orderId) {
    await clearPendingGatewayOrderCookie();
    return true;
  }

  const staleQuote = jar.get(STOREFRONT_SESSION_COOKIES.quote)?.value;
  jar.delete(STOREFRONT_SESSION_COOKIES.quote);

  await clearQuoteBeforeRestore(handshake, staleQuote);

  const quoteId = await fetchRestoredQuoteIdAfterFailedPayment(
    handshake,
    orderId,
    mage
  );
  if (!quoteId) return false;

  if (mage) {
    await dedupeCartLinesBySku({ handshake, mage, quote: quoteId });
  }

  jar.set(STOREFRONT_SESSION_COOKIES.quote, quoteId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
  });
  jar.set(GATEWAY_RESTORED_ORDER_COOKIE, orderId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: 60 * 60,
  });
  await clearPendingGatewayOrderCookie();
  return true;
}

export function buildCartUrlAfterGatewayReturn(
  status: "cancel" | "failure",
  reason?: string | null
): string {
  const params = new URLSearchParams({
    payment: status === "cancel" ? "cancelled" : "failed",
  });
  if (reason?.trim()) params.set("reason", reason.trim());
  return `/cart?${params.toString()}`;
}

/** @deprecated Use {@link buildCartUrlAfterGatewayReturn}. */
export const buildCartUrlAfterTabbyReturn = buildCartUrlAfterGatewayReturn;

export type TamaraOrderLimits = {
  min: number;
  max: number;
};

export function getTamaraOrderLimits(): TamaraOrderLimits {
  const minRaw = process.env.NEXT_PUBLIC_TAMARA_MIN_VALUE;
  const maxRaw = process.env.NEXT_PUBLIC_TAMARA_MAX_VALUE;
  const minParsed = minRaw ? Number.parseFloat(minRaw) : Number.NaN;
  const maxParsed = maxRaw ? Number.parseFloat(maxRaw) : Number.NaN;

  return {
    min: Number.isFinite(minParsed) && minParsed > 0 ? minParsed : 50,
    max: Number.isFinite(maxParsed) && maxParsed > 0 ? maxParsed : 25000,
  };
}

export function validateTamaraOrderAmount(total: number): string | null {
  const { min, max } = getTamaraOrderLimits();
  if (total < min) {
    return `Tamara requires a minimum order of ${min} SAR. Your cart total is ${total} SAR.`;
  }
  if (total > max) {
    return `Tamara is available for orders up to ${max.toLocaleString()} SAR. Your cart total is ${total} SAR.`;
  }
  return null;
}
