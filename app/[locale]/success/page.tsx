import { notFound } from "next/navigation";

import { buildLoginHref } from "@/lib/i18n/auth-navigation";
import { localizedRedirect } from "@/lib/i18n/safe-navigation";

import { redirectFailedPaymentReturn } from "@/lib/checkout/redirect-failed-payment";
import { SuccessPageClient } from "@/components/success/success-page-client";
import { getOrderById } from "@/lib/api/orders";
import { mapOrderSummary } from "@/lib/orders/map-order-summary";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

type PageProps = {
  searchParams: Promise<{ success?: string; order_id?: string; reason?: string }>;
};

/**
 * Legacy Payfort return: `/success?success=true&order_id=279660`
 * Requires logged-in customer (`mage`) — see middleware + backend hardening.
 */
export default async function SuccessPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const orderId = params.order_id?.trim();
  const isSuccess = params.success !== "false";

  if (!orderId) {
    notFound();
  }

  if (!isSuccess) {
    redirectFailedPaymentReturn(orderId, params.reason);
  }

  const session = await readStorefrontSession();
  const returnPath = `/success?success=true&order_id=${encodeURIComponent(orderId)}`;

  if (!session.handshake) {
    await localizedRedirect(buildLoginHref(returnPath));
  }

  if (!session.mage) {
    await localizedRedirect(buildLoginHref(returnPath));
  }

  const res = await getOrderById(session.handshake, orderId, session.mage);
  if (!res.ok) {
    notFound();
  }

  const order = mapOrderSummary(res.body, orderId);
  if (!order) {
    notFound();
  }

  return <SuccessPageClient order={order} orderIdFromUrl={orderId} />;
}
