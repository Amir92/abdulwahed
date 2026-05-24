import type { OrderSummaryView } from "@/lib/orders/map-order-summary";
import type { OrderTrackingView } from "@/lib/orders/map-order-tracking";

export type OrderTimelineStepState = "done" | "current" | "upcoming";

export type OrderTimelineStep = {
  key: string;
  title: string;
  /** Single line under title (date/time or hint). */
  subtitle: string;
  state: OrderTimelineStepState;
  /** e.g. "In progress" */
  badge?: string;
};

function formatStepDate(d: Date): string {
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function addMs(iso: string | null, ms: number): Date | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return null;
  return new Date(t + ms);
}

/**
 * Vertical milestone timeline (UX parity with legacy / design).
 * Dates for intermediate steps are **estimated** from `created_at` when Magento does not send each milestone.
 * Carrier **`tracking`** enriches “Out for delivery” when present.
 */
export function buildOrderTimelineSteps(
  order: OrderSummaryView,
  statusUi: "processing" | "shipped" | "delivered" | "cancelled",
  tracking: OrderTrackingView | null
): { steps: OrderTimelineStep[]; estimatedDeliveryLabel: string | null } {
  const placed = order.createdAt;
  const placedDate = placed ? new Date(placed) : null;
  const paymentAt = addMs(placed, 3 * 60 * 1000);
  const packedAt = addMs(placed, 24 * 60 * 60 * 1000);
  const outAt = addMs(placed, 48 * 60 * 60 * 1000);
  const deliveredAt = addMs(placed, 5 * 24 * 60 * 60 * 1000);

  const lastTrackingEvent = tracking?.events?.length
    ? tracking.events[tracking.events.length - 1]
    : null;
  const trackingHint =
    lastTrackingEvent &&
    [lastTrackingEvent.date, lastTrackingEvent.time, lastTrackingEvent.description].filter(Boolean).join(" · ");

  const estDelivery =
    statusUi !== "delivered" && deliveredAt && !Number.isNaN(deliveredAt.getTime())
      ? formatStepDate(deliveredAt)
      : null;

  if (statusUi === "cancelled") {
    return {
      estimatedDeliveryLabel: null,
      steps: [
        {
          key: "placed",
          title: "Order Placed",
          subtitle: placedDate && !Number.isNaN(placedDate.getTime()) ? formatStepDate(placedDate) : "—",
          state: "done",
        },
        {
          key: "cancelled",
          title: "Order cancelled",
          subtitle: "This order will not be shipped.",
          state: "current",
        },
      ],
    };
  }

  const steps: OrderTimelineStep[] = [];

  steps.push({
    key: "placed",
    title: "Order Placed",
    subtitle: placedDate && !Number.isNaN(placedDate.getTime()) ? formatStepDate(placedDate) : "—",
    state: "done",
  });

  steps.push({
    key: "payment",
    title: "Payment Confirmed",
    subtitle: paymentAt ? formatStepDate(paymentAt) : "—",
    state: "done",
  });

  if (statusUi === "processing") {
    steps.push({
      key: "packed",
      title: "Packed & Dispatched",
      subtitle: "We're preparing your shipment.",
      state: "current",
      badge: "In progress",
    });
    steps.push({
      key: "out",
      title: "Out for Delivery",
      subtitle: "Waiting for dispatch.",
      state: "upcoming",
    });
    steps.push({
      key: "delivered",
      title: "Delivered",
      subtitle: estDelivery ? `Expected: ${estDelivery}` : "—",
      state: "upcoming",
    });
    return { steps, estimatedDeliveryLabel: estDelivery };
  }

  if (statusUi === "shipped") {
    steps.push({
      key: "packed",
      title: "Packed & Dispatched",
      subtitle: packedAt ? formatStepDate(packedAt) : "—",
      state: "done",
    });
    steps.push({
      key: "out",
      title: "Out for Delivery",
      subtitle: trackingHint || (outAt ? formatStepDate(outAt) : "On the way to you"),
      state: "current",
      badge: "In progress",
    });
    steps.push({
      key: "delivered",
      title: "Delivered",
      subtitle: estDelivery ? `Expected: ${estDelivery}` : "—",
      state: "upcoming",
    });
    return { steps, estimatedDeliveryLabel: estDelivery };
  }

  // delivered
  steps.push({
    key: "packed",
    title: "Packed & Dispatched",
    subtitle: packedAt ? formatStepDate(packedAt) : "—",
    state: "done",
  });
  steps.push({
    key: "out",
    title: "Out for Delivery",
    subtitle: outAt ? formatStepDate(outAt) : "—",
    state: "done",
  });
  steps.push({
    key: "delivered",
    title: "Delivered",
    subtitle: deliveredAt ? formatStepDate(deliveredAt) : "—",
    state: "done",
  });

  return { steps, estimatedDeliveryLabel: null };
}
