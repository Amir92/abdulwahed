import { notFound } from "next/navigation";

import { OrderDetailPageClient } from "@/components/account/order-detail-page-client";
import { loadAccountCustomerBrief } from "@/lib/account/load-account-orders-data";
import { extractStorefrontErrorMessage } from "@/lib/api/storefront-error";
import { getOrderById, postOrderTrackingDetails } from "@/lib/api/orders";
import { mapOrderSummary } from "@/lib/orders/map-order-summary";
import { mapOrderTrackingPayload, type OrderTrackingView } from "@/lib/orders/map-order-tracking";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = rawId?.trim();
  if (!id) notFound();

  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) {
    notFound();
  }

  const res = await getOrderById(session.handshake, id, session.mage);
  if (!res.ok) {
    notFound();
  }

  const order = mapOrderSummary(res.body, id);
  if (!order) {
    notFound();
  }

  const customer = await loadAccountCustomerBrief();

  let tracking: OrderTrackingView | null = null;
  let trackingError: string | null = null;
  const emailForTracking = (order.email || customer?.email || "").trim();
  if (emailForTracking && order.incrementId) {
    const tr = await postOrderTrackingDetails(session.handshake, order.incrementId, emailForTracking);
    if (tr.ok) {
      const mapped = mapOrderTrackingPayload(tr.body);
      if (mapped.ok) tracking = mapped.data;
      else trackingError = mapped.message;
    } else {
      trackingError =
        extractStorefrontErrorMessage(tr.body) ?? "Could not load shipment tracking.";
    }
  }

  return (
    <OrderDetailPageClient
      order={order}
      customer={customer}
      tracking={tracking}
      trackingError={trackingError}
    />
  );
}
