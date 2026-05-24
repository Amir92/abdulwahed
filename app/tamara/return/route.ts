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
 * Tamara return URLs (configure in Magento / Tamara merchant settings).
 * Restores cart from `awh_pending_order` on cancel or failure.
 */
export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status") ?? "cancel";
  const handshake = request.cookies.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;
  const orderId =
    request.nextUrl.searchParams.get("order_id")?.trim() ||
    request.cookies.get(PENDING_GATEWAY_ORDER_COOKIE)?.value?.trim();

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
      ? buildCartUrlAfterGatewayReturn("failure", "Tamara payment could not be completed")
      : buildCartUrlAfterGatewayReturn("cancel");

  const response = NextResponse.redirect(new URL(cartPath, request.url));

  if (handshake && orderId) {
    await applyGatewayCartRestoreToResponse(request, response, handshake, orderId);
  }

  response.cookies.delete(PENDING_GATEWAY_ORDER_COOKIE);
  return response;
}
