import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { applyGatewayCartRestoreToResponse } from "@/lib/checkout/gateway-cart-restore";
import { buildCartUrlAfterGatewayReturn } from "@/lib/checkout/restore-gateway-cart";
import {
  GATEWAY_RESTORED_ORDER_COOKIE,
  PENDING_GATEWAY_ORDER_COOKIE,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";

/**
 * Tabby merchant return URLs (`NEXT_PUBLIC_TABBY_SUCCESS` / `_CANCEL` / `_FAILURE`).
 * Tabby appends `payment_id`; we restore the cart using `awh_pending_order` set at checkout.
 */
export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status") ?? "cancel";
  const handshake = request.cookies.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;
  const orderId = request.cookies.get(PENDING_GATEWAY_ORDER_COOKIE)?.value?.trim();

  if (status === "success") {
    const successParams = new URLSearchParams({ success: "true" });
    if (orderId) successParams.set("order_id", orderId);
    const response = NextResponse.redirect(
      new URL(`/success?${successParams.toString()}`, request.url)
    );
    response.cookies.delete(PENDING_GATEWAY_ORDER_COOKIE);
    response.cookies.delete(GATEWAY_RESTORED_ORDER_COOKIE);
    return response;
  }

  const cartPath =
    status === "failure"
      ? buildCartUrlAfterGatewayReturn("failure", "Tabby payment could not be completed")
      : buildCartUrlAfterGatewayReturn("cancel");

  const response = NextResponse.redirect(new URL(cartPath, request.url));

  if (handshake && orderId) {
    await applyGatewayCartRestoreToResponse(request, response, handshake, orderId);
  }

  response.cookies.delete(PENDING_GATEWAY_ORDER_COOKIE);
  return response;
}
