import { restoreActiveCart } from "@/lib/api/orders";
import { extractQuoteIdFromCreateCartBody } from "@/lib/api/cart-parse";

/** Restore cart quote after failed gateway payment — used from Route Handlers. */
export async function fetchRestoredQuoteIdAfterFailedPayment(
  handshake: string,
  orderId: string,
  mage?: string
): Promise<string | null> {
  const res = await restoreActiveCart(handshake, orderId, mage);
  if (!res.ok) return null;
  return extractQuoteIdFromCreateCartBody(res.body);
}

export function buildCartUrlAfterFailedPayment(reason?: string | null): string {
  const params = new URLSearchParams({ payment: "failed" });
  if (reason?.trim()) {
    params.set("reason", reason.trim());
  }
  return `/cart?${params.toString()}`;
}
