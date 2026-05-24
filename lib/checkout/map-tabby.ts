function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function unwrapTabbyData(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  return asRecord(root.data) ?? root;
}

function collectTabbyMessages(data: Record<string, unknown>): string[] {
  const messages: string[] = [];

  const push = (value: unknown) => {
    if (typeof value === "string" && value.trim()) messages.push(value.trim());
  };

  push(data.message);
  push(data.error);
  push(data.rejection_reason);

  const configuration = asRecord(data.configuration);
  push(configuration?.rejection_reason);

  if (Array.isArray(data.warnings)) {
    for (const row of data.warnings) {
      const warn = asRecord(row);
      push(warn?.message);
    }
  }

  if (Array.isArray(data.errors)) {
    for (const row of data.errors) {
      if (typeof row === "string") push(row);
      else push(asRecord(row)?.message);
    }
  }

  return messages;
}

/** Legacy redirect: `configuration.available_products.installments[0].web_url`. */
export function parseTabbyCheckoutResponse(body: unknown): {
  webUrl: string | null;
  warnings: string[];
} {
  const data = unwrapTabbyData(body);
  if (!data) return { webUrl: null, warnings: [] };

  const warnings = collectTabbyMessages(data);

  if (data.status === "rejected" && warnings.length === 0) {
    warnings.push("Tabby is not available for this order.");
  }

  const configuration = asRecord(data.configuration);
  const available = asRecord(configuration?.available_products);
  const installments = available?.installments;
  if (!Array.isArray(installments) || installments.length === 0) {
    if (warnings.length === 0) {
      warnings.push(
        "Tabby did not offer installments for this order. The amount may be below Tabby's minimum."
      );
    }
    return { webUrl: null, warnings };
  }

  const first = asRecord(installments[0]);
  const webUrl = typeof first?.web_url === "string" ? first.web_url : null;
  return { webUrl, warnings };
}

export function formatTabbyCheckoutError(warnings: string[], minAmountSar: number): string {
  if (warnings.length > 0) return warnings.join(" ");
  return `Tabby is not available for this order. Minimum order amount is ${minAmountSar} SAR.`;
}

function asRecordFromOrder(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  const data = asRecord(root.data);
  return asRecord(data?.data) ?? data ?? root;
}

export function tabbyAmountsFromOrder(body: unknown): {
  grandTotal: string;
  taxAmount: string;
  discountAmount: string;
  shippingAmount: string;
  incrementId: string;
} | null {
  const order = asRecordFromOrder(body);
  if (!order) return null;

  const incrementId = String(order.increment_id ?? order.order_id ?? "").trim();
  if (!incrementId) return null;

  const str = (value: unknown, fallback = "0") => {
    if (value == null || value === "") return fallback;
    return String(value);
  };

  return {
    grandTotal: str(order.grand_total),
    taxAmount: str(order.base_tax_amount ?? order.tax_amount),
    discountAmount: str(order.discount_amount, "0"),
    shippingAmount: str(order.base_shipping_amount ?? order.shipping_amount, "0"),
    incrementId,
  };
}

export function tabbyBuyerFromOrder(
  body: unknown,
  fallbackEmail: string
): {
  firstname: string;
  lastname: string;
  email: string;
  telephone: string;
  city: string;
  streetLine: string;
} | null {
  const order = asRecordFromOrder(body);
  if (!order) return null;

  const addr =
    asRecord(order.shipping_address) ?? asRecord(order.billing_address);

  if (!addr) return null;

  const streetRaw = addr.street;
  const streetLine = Array.isArray(streetRaw)
    ? String(streetRaw[0] ?? "")
    : String(streetRaw ?? "");

  const email = String(addr.email ?? fallbackEmail).trim();
  if (!email) return null;

  return {
    firstname: String(addr.firstname ?? ""),
    lastname: String(addr.lastname ?? ""),
    email,
    telephone: String(addr.telephone ?? ""),
    city: String(addr.city ?? ""),
    streetLine,
  };
}
