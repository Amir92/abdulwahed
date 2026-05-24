function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Legacy track-order page reads `order.data.data` from axios; normalize nested shapes. */
function unwrapTrackingRoot(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  const d1 = asRecord(root.data);
  if (!d1) return root;
  const d2 = asRecord(d1.data);
  return d2 ?? d1;
}

export type OrderTrackingEventView = {
  location: string;
  date: string;
  time: string;
  description: string;
};

export type OrderTrackingView = {
  awb: string;
  shippingMethodLabel: string;
  events: OrderTrackingEventView[];
  orderDate: string;
  status: string;
  incrementId: string;
};

function mapEvent(row: unknown): OrderTrackingEventView | null {
  const r = asRecord(row);
  if (!r) return null;
  return {
    location: String(r.location ?? r.Location ?? "—"),
    date: String(r.date ?? r.Date ?? "—"),
    time: String(r.time ?? r.Time ?? "—"),
    description: String(r.description ?? r.Description ?? r.shipment_status ?? "—"),
  };
}

export function mapOrderTrackingPayload(body: unknown):
  | { ok: true; data: OrderTrackingView }
  | { ok: false; message: string } {
  const row = unwrapTrackingRoot(body);
  if (!row) {
    return { ok: false, message: "No tracking data returned." };
  }

  if (row.success === false || row.success === "false") {
    const msg = String(row.message ?? "").trim() || "Could not load tracking.";
    return { ok: false, message: msg };
  }

  const msg = typeof row.message === "string" ? row.message.trim() : "";
  if (msg === "Invalid Params" || msg.toLowerCase().includes("invalid")) {
    return {
      ok: false,
      message: "Tracking is not available for this order yet, or details could not be found.",
    };
  }

  const events: OrderTrackingEventView[] = [];
  const rawDetails = row.aramex_details ?? row.tracking_details;
  if (Array.isArray(rawDetails)) {
    for (const item of rawDetails) {
      const ev = mapEvent(item);
      if (ev) events.push(ev);
    }
  }

  return {
    ok: true,
    data: {
      awb: String(row.awb_tracking_numbers ?? row.awb ?? row.tracking_number ?? "").trim(),
      shippingMethodLabel: String(row.shipping_method ?? row.carrier ?? "").trim() || "—",
      events,
      orderDate: String(row.order_date ?? "").trim(),
      status: String(row.status ?? "").trim() || "—",
      incrementId: String(row.increment_id ?? "").trim() || "—",
    },
  };
}
