import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { buildCartUrlAfterFailedPayment } from "@/lib/checkout/failed-payment-return";
import { applyGatewayCartRestoreToResponse } from "@/lib/checkout/gateway-cart-restore";
import { STOREFRONT_SESSION_COOKIES } from "@/lib/session/constants";

/**
 * Payfort failure return handler (legacy: layout + `/checkout?success=false`).
 * Cookie writes must happen here — not in Server Components.
 */
export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order_id")?.trim();
  const reason = request.nextUrl.searchParams.get("reason");

  const cartUrl = buildCartUrlAfterFailedPayment(reason);
  const response = NextResponse.redirect(new URL(cartUrl, request.url));

  if (!orderId) {
    return response;
  }

  const handshake = request.cookies.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;
  if (!handshake) {
    return response;
  }

  await applyGatewayCartRestoreToResponse(request, response, handshake, orderId);

  return response;
}
