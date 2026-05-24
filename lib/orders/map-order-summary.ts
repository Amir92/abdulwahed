import { getImageBaseUrl } from "@/lib/env/public";

export type OrderSummaryLine = {
  name: string;
  sku: string;
  qty: number;
  price: number;
  imageUrl: string;
};

export type OrderSummaryView = {
  orderId: string;
  incrementId: string;
  status: string;
  state: string;
  createdAt: string | null;
  grandTotal: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  customerName: string;
  email: string;
  phone: string;
  paymentMethod: string;
  shippingMethod: string;
  /** Shipping / delivery address when present on the order payload */
  shipName: string;
  shipPhone: string;
  shipLine1: string;
  shipLine2: string;
  items: OrderSummaryLine[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
}

function unwrapOrder(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  const data = asRecord(root.data);
  if (data) return asRecord(data.data) ?? data;
  return root;
}

function mapOrderItem(row: unknown, imgBase: string): OrderSummaryLine | null {
  const item = asRecord(row);
  if (!item) return null;

  const ext = asRecord(item.extension_attributes);
  const productImage = ext?.product_image ? String(ext.product_image) : "";
  const imageUrl = productImage
    ? `${imgBase}/catalog/product${productImage}`
    : "/placeholder.svg";

  return {
    name: String(item.name ?? "Product"),
    sku: String(ext?.product_sku ?? item.sku ?? ""),
    qty: Number(item.qty_ordered ?? item.qty ?? 1) || 1,
    price: parseAmount(item.price_incl_tax ?? item.price ?? 0),
    imageUrl,
  };
}

const PAYMENT_LABELS: Record<string, string> = {
  cashondelivery: "Cash on delivery",
  aps_fort_cc: "Credit / debit card",
  aps_fort_vault: "Saved card",
  tabby_installments: "Tabby",
  tamara_pay_by_instalments_4: "Tamara",
  baseetapayment: "Baseeta",
  mestores_applepay: "Apple Pay",
};

function formatPaymentMethod(code: string): string {
  if (!code) return "—";
  return PAYMENT_LABELS[code] ?? code.replace(/_/g, " ");
}

export function mapOrderSummary(body: unknown, fallbackOrderId?: string): OrderSummaryView | null {
  const order = unwrapOrder(body);
  if (!order) return null;

  const incrementId = String(
    order.increment_id ?? order.order_id ?? fallbackOrderId ?? ""
  );
  if (!incrementId) return null;

  const billing = asRecord(order.billing_address);
  const payment = asRecord(order.payment);
  const extRoot = asRecord(order.extension_attributes);
  const shippingAddr = asRecord(order.shipping_address);

  const shipFirst = String(shippingAddr?.firstname ?? billing?.firstname ?? "");
  const shipLast = String(shippingAddr?.lastname ?? billing?.lastname ?? "");
  const shipStreet = Array.isArray(shippingAddr?.street)
    ? (shippingAddr.street as unknown[]).map(String).filter(Boolean).join(", ")
    : String(shippingAddr?.street ?? "");
  const shipCity = String(shippingAddr?.city ?? "");
  const shipRegion = String(shippingAddr?.region ?? "");
  const shipPostcode = String(shippingAddr?.postcode ?? "");
  const shipCountry = String(shippingAddr?.country_id ?? "");
  const shipLine2 = [shipCity, shipRegion, shipPostcode, shipCountry].filter(Boolean).join(", ");

  const first = String(billing?.firstname ?? "");
  const last = String(billing?.lastname ?? "");

  const imgBase = getImageBaseUrl() ?? "";
  const items: OrderSummaryLine[] = [];
  if (Array.isArray(order.items)) {
    for (const row of order.items) {
      const line = mapOrderItem(row, imgBase);
      if (line) items.push(line);
    }
  }

  return {
    orderId: String(order.entity_id ?? order.order_id ?? fallbackOrderId ?? incrementId),
    incrementId,
    status: String(order.status ?? "pending"),
    state: String(order.state ?? order.status ?? "pending"),
    createdAt: order.created_at ? String(order.created_at) : null,
    grandTotal: parseAmount(order.grand_total),
    subtotal: parseAmount(order.subtotal_incl_tax ?? order.subtotal),
    discount: Math.abs(parseAmount(order.discount_amount)),
    shipping: parseAmount(order.base_shipping_amount ?? order.shipping_amount),
    tax: parseAmount(order.base_tax_amount ?? order.tax_amount),
    customerName: `${first} ${last}`.trim() || "Customer",
    email: String(billing?.email ?? ""),
    phone: String(billing?.telephone ?? ""),
    paymentMethod: formatPaymentMethod(
      String(
        payment?.method ??
          (Array.isArray(payment?.additional_information)
            ? payment.additional_information[0]
            : payment?.additional_information) ??
          ""
      )
    ),
    shippingMethod: String(
      order.shipping_description ??
        extRoot?.shipping_description ??
        shippingAddr?.shipping_description ??
        "—"
    ),
    shipName: `${shipFirst} ${shipLast}`.trim() || `${first} ${last}`.trim() || "Customer",
    shipPhone: String(shippingAddr?.telephone ?? billing?.telephone ?? ""),
    shipLine1: shipStreet,
    shipLine2,
    items,
  };
}
