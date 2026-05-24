import { getImageBaseUrl } from "@/lib/env/public";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

export function unwrapCustomerMe(body: unknown): Record<string, unknown> | null {
  const root = asRecord(body);
  if (!root) return null;
  const d1 = asRecord(root.data);
  if (d1) {
    const d2 = asRecord(d1.data);
    if (d2) return d2;
    return d1;
  }
  return root;
}

export type AccountCustomerView = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
};

export function mapCustomerMeBody(body: unknown): AccountCustomerView | null {
  const row = unwrapCustomerMe(body);
  if (!row) return null;
  const id = row.id ?? row.entity_id;
  if (id === undefined || id === null || id === "") return null;

  const firstName = String(row.firstname ?? row.first_name ?? "");
  const lastName = String(row.lastname ?? row.last_name ?? "");
  const email = String(row.email ?? "");

  return {
    id: String(id),
    email,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`.trim() || email || "Customer",
  };
}

export function accountCustomerFromProfileCookie(row: {
  id?: number | string;
  email?: string;
  firstName?: string;
  lastName?: string;
}): AccountCustomerView | null {
  if (row.id === undefined || row.id === null) return null;
  const firstName = String(row.firstName ?? "");
  const lastName = String(row.lastName ?? "");
  const email = String(row.email ?? "");
  return {
    id: String(row.id),
    email,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`.trim() || email || "Customer",
  };
}

/** Full profile for `/account/profile` — extends customer view with phone from Magento. */
export type AccountProfileDetail = AccountCustomerView & {
  phone: string;
};

function customAttributeValue(row: Record<string, unknown>, code: string): string {
  const raw = row.custom_attributes;
  if (!Array.isArray(raw)) return "";
  for (const entry of raw) {
    const r = entry as Record<string, unknown>;
    if (String(r.attribute_code ?? "") === code) return String(r.value ?? "");
  }
  return "";
}

export function mapAccountProfileDetail(body: unknown): AccountProfileDetail | null {
  const base = mapCustomerMeBody(body);
  if (!base) return null;
  const row = unwrapCustomerMe(body);
  if (!row) return null;

  const phone =
    String(row.telephone ?? "").trim() ||
    customAttributeValue(row, "mobilenumber").trim() ||
    customAttributeValue(row, "mobile_number").trim();

  return {
    ...base,
    phone,
  };
}

function extractOrderListPayload(body: unknown): { items: unknown[]; totalCount: number } | null {
  const root = asRecord(body);
  if (!root) return null;

  const tryBucket = (bucket: Record<string, unknown> | null): { items: unknown[]; totalCount: number } | null => {
    if (!bucket) return null;
    const items = bucket.items;
    if (!Array.isArray(items)) return null;
    return {
      items,
      totalCount: Number(bucket.total_count ?? items.length) || items.length,
    };
  };

  const d1 = asRecord(root.data);
  const d2 = d1 ? asRecord(d1.data) : null;

  return tryBucket(d2) ?? tryBucket(d1) ?? tryBucket(root);
}

export type OrderListItemView = {
  entityId: string;
  incrementId: string;
  displayId: string;
  dateIso: string | null;
  dateLabel: string;
  total: number;
  statusRaw: string;
  statusUi: string;
  items: Array<{ name: string; image: string }>;
};

export function mapCustomerOrdersListBody(body: unknown): OrderListItemView[] {
  const parsed = extractOrderListPayload(body);
  if (!parsed) return [];
  const out: OrderListItemView[] = [];
  for (const row of parsed.items) {
    const mapped = mapOrderListItemRow(row);
    if (mapped) out.push(mapped);
  }
  return out;
}

function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
}

function imageUrlFromItemRow(row: unknown): string {
  const item = asRecord(row);
  if (!item) return "/placeholder.svg";
  const ext = asRecord(item.extension_attributes);
  const productImage = ext?.product_image ? String(ext.product_image) : "";
  const imgBase = getImageBaseUrl() ?? "";
  if (productImage) {
    return `${imgBase}/catalog/product${productImage}`;
  }
  return "/placeholder.svg";
}

/** UI filter bucket: processing | shipped | delivered | cancelled */
export function normalizeOrderStatusForUi(magentoStatus: string): string {
  const s = magentoStatus.toLowerCase().replace(/\s+/g, "_");

  if (s.includes("cancel") || s === "closed" || s === "canceled") {
    return "cancelled";
  }
  if (s === "complete" || s === "delivered" || s.includes("complete")) {
    return "delivered";
  }
  if (s.includes("ship") || s === "processing_shipping" || s.includes("picked")) {
    return "shipped";
  }
  return "processing";
}

function formatListDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function mapOrderListItemRow(row: unknown): OrderListItemView | null {
  const order = asRecord(row);
  if (!order) return null;

  const entityId = order.entity_id ?? order.order_id;
  const incrementId = String(order.increment_id ?? "");
  if (entityId === undefined || entityId === null || entityId === "") return null;

  const statusRaw = String(order.status ?? "pending");
  const statusUi = normalizeOrderStatusForUi(statusRaw);

  const itemsIn: unknown[] = Array.isArray(order.items) ? order.items : [];
  const items: OrderListItemView["items"] = [];
  for (const line of itemsIn) {
    const item = asRecord(line);
    if (!item) continue;
    items.push({
      name: String(item.name ?? "Product"),
      image: imageUrlFromItemRow(line),
    });
  }

  const createdAt = order.created_at ? String(order.created_at) : null;
  const displayId = incrementId ? (incrementId.startsWith("AWH") ? incrementId : `ON${incrementId}`) : String(entityId);

  return {
    entityId: String(entityId),
    incrementId,
    displayId,
    dateIso: createdAt,
    dateLabel: formatListDate(createdAt),
    total: parseAmount(order.grand_total),
    statusRaw,
    statusUi,
    items,
  };
}
