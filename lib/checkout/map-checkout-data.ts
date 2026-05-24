import { mapCartResponse } from "@/lib/cart/map-cart-response";
import type { CartViewModel } from "@/lib/cart/types";

export type CheckoutAddress = {
  id: number | string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  default?: boolean;
  regionId?: number | string;
  /** Raw Magento address row for `POST /cart/shippingaddress`. */
  magento?: Record<string, unknown>;
};

import { mapSavedCards, type SavedCardOption } from "@/lib/checkout/map-payfort";

export type { SavedCardOption };

export type PaymentMethodOption = {
  code: string;
  title: string;
  /** Saved cards from `aps_fort_vault` payment method row. */
  savedCards?: SavedCardOption[];
};

export type ShippingMethodOption = {
  code: string;
  title: string;
  price: number;
  enabled: boolean;
  availableStores?: { id: number | string; name: string }[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function normalizeId(value: unknown, fallback: number): number | string {
  if (typeof value === "string" || typeof value === "number") return value;
  return fallback;
}

function unwrapList(body: unknown): unknown[] {
  if (Array.isArray(body)) return body;
  const root = asRecord(body);
  if (!root) return [];
  const data = asRecord(root.data);
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data as unknown[];
  if (data && Array.isArray(data.items)) return data.items as unknown[];
  if (Array.isArray(root.data)) return root.data;
  return [];
}

const PAYMENT_METHOD_LIST_KEYS = [
  "payment-methods",
  "payment_methods",
  "available_payment_methods",
  "methods",
  "paymentMethods",
] as const;

function listFromPaymentMethodKeys(rec: Record<string, unknown> | null): unknown[] {
  if (!rec) return [];
  for (const k of PAYMENT_METHOD_LIST_KEYS) {
    const v = rec[k];
    if (Array.isArray(v) && v.length > 0) return v;
  }
  return [];
}

function parseMaybeJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const s = value.trim();
  if (!s.startsWith("{") && !s.startsWith("[")) return value;
  try {
    return JSON.parse(s) as unknown;
  } catch {
    return value;
  }
}

/** Normalize Payfort vault `data` / tokens into an array of card rows. */
function coercePayfortVaultRows(data: unknown): unknown[] {
  const parsed = parseMaybeJson(data);
  if (Array.isArray(parsed)) return parsed;
  const o = asRecord(parsed);
  if (!o) return [];
  if (Array.isArray(o.items)) return o.items;
  if (Array.isArray(o.cards)) return o.cards;
  if (Array.isArray(o.data)) return o.data;
  if (Array.isArray(o.tokens)) return o.tokens;
  const ext = asRecord(o.extension_attributes);
  if (ext && Array.isArray(ext.agreement_tokens)) return ext.agreement_tokens;
  return [];
}

function mergeSavedCardLists(primary: SavedCardOption[], secondary: SavedCardOption[]): SavedCardOption[] {
  const seen = new Set<string>();
  const out: SavedCardOption[] = [];
  for (const c of primary) {
    if (seen.has(c.publicHash)) continue;
    seen.add(c.publicHash);
    out.push(c);
  }
  for (const c of secondary) {
    if (seen.has(c.publicHash)) continue;
    seen.add(c.publicHash);
    out.push(c);
  }
  return out;
}

/** Payment methods list — API shapes vary (`unwrapList` vs `payment-methods` style). */
function unwrapPaymentMethodsList(body: unknown): unknown[] {
  const direct = unwrapList(body);
  if (direct.length > 0) return direct;

  const root = asRecord(body);
  const fromRoot = listFromPaymentMethodKeys(root);
  if (fromRoot.length > 0) return fromRoot;

  if (!root) return [];
  const data = asRecord(root.data);
  const inner = asRecord(data?.data ?? data) ?? data;
  return listFromPaymentMethodKeys(inner);
}

function unwrapShipmentMethods(body: unknown): unknown[] {
  const root = asRecord(body);
  if (!root) return [];
  const data = asRecord(root.data);
  const inner = asRecord(data?.data ?? data);
  const methods = inner?.["shipment-methods"];
  if (Array.isArray(methods)) return methods;
  return unwrapList(body);
}

export function mapRegions(body: unknown): { id: string | number; name: string }[] {
  return unwrapList(body)
    .map((row) => {
      const r = asRecord(row);
      if (!r) return null;
      const id = r.id ?? r.region_id;
      const name = r.name ?? r.default_name;
      if (id == null || !name) return null;
      return { id, name: String(name) };
    })
    .filter((r): r is { id: string | number; name: string } => r != null);
}

export type CustomerRegion = {
  id: string | number;
  name: string;
  title?: string;
};

/** `GET /customer/getCities` — legacy `{ label, value, title }` options. */
export function mapCustomerCities(body: unknown): CustomerRegion[] {
  const root = asRecord(body);
  const nested = asRecord(root?.data);
  const list = unwrapList(nested?.data ?? nested ?? body);

  return list
    .map((row) => {
      const r = asRecord(row);
      if (!r) return null;
      const id = r.value ?? r.region_id ?? r.id;
      const name = r.label ?? r.title ?? r.name ?? r.default_name;
      if (id == null || id === "" || name == null || String(name).trim() === "") {
        return null;
      }
      const title = r.title != null ? String(r.title).trim() : undefined;
      return {
        id,
        name: String(name).trim(),
        ...(title ? { title } : {}),
      };
    })
    .filter((r): r is CustomerRegion => r != null);
}

export function mapCustomerAddresses(body: unknown): CheckoutAddress[] {
  const addresses: CheckoutAddress[] = [];

  unwrapList(body).forEach((row, index) => {
    const a = asRecord(row);
    if (!a) return;
    const street = Array.isArray(a.street) ? a.street.join(", ") : String(a.street ?? "");
    if (!street) return;

    const first = String(a.firstname ?? "");
    const last = String(a.lastname ?? "");
    const regionId = a.region_id ?? asRecord(a.region)?.region_id;
    addresses.push({
      id: normalizeId(a.id, index),
      label: String(a.address_label ?? (index === 0 ? "Home" : "Address")),
      name: `${first} ${last}`.trim() || "Customer",
      phone: String(a.telephone ?? ""),
      line1: street,
      city: String(a.city ?? ""),
      default: Boolean(a.default_shipping ?? a.default_billing),
      regionId: regionId != null ? normalizeId(regionId, index) : undefined,
      magento: { ...a },
    });
  });

  return addresses;
}

export function mapPaymentMethods(body: unknown): PaymentMethodOption[] {
  const raw: PaymentMethodOption[] = [];

  for (const row of unwrapPaymentMethodsList(body)) {
    const m = asRecord(row);
    if (!m) continue;
    const code = m.code ?? m.method_code ?? m.payment_code;
    if (!code) continue;

    const method: PaymentMethodOption = {
      code: String(code),
      title: String(m.title ?? m.label ?? m.english_name ?? m.arabic_name ?? code),
    };

    const vaultPayload =
      method.code === "aps_fort_vault" || method.code === "aps_fort_cc"
        ? (m.data ?? m.tokens ?? m.extension_attributes)
        : undefined;

    if (method.code === "aps_fort_vault") {
      method.savedCards = mapSavedCards(coercePayfortVaultRows(vaultPayload));
    }

    if (method.code === "aps_fort_cc") {
      const fromCc = mapSavedCards(coercePayfortVaultRows(vaultPayload));
      if (fromCc.length > 0) method.savedCards = fromCc;
    }

    raw.push(method);
  }

  const vaultCards = raw.find((item) => item.code === "aps_fort_vault")?.savedCards;

  const merged = raw
    .filter((item) => item.code !== "aps_fort_vault")
    .map((item) =>
      item.code === "aps_fort_cc" && vaultCards && vaultCards.length > 0
        ? { ...item, savedCards: mergeSavedCardLists(vaultCards, item.savedCards ?? []) }
        : item
    );

  const attached = merged.some((m) => m.savedCards && m.savedCards.length > 0);
  if (vaultCards && vaultCards.length > 0 && !attached) {
    const ccIdx = merged.findIndex((m) => m.code === "aps_fort_cc");
    if (ccIdx >= 0) {
      merged[ccIdx] = { ...merged[ccIdx], savedCards: vaultCards };
    } else {
      merged.unshift({
        code: "aps_fort_cc",
        title: "Credit / Debit Card",
        savedCards: vaultCards,
      });
    }
  }

  return merged;
}

/** Payfort / Magento token cards attached to a payment method row (after {@link mapPaymentMethods}). */
export function collectSavedCardsFromPaymentMethods(methods: PaymentMethodOption[]): SavedCardOption[] {
  const seen = new Set<string>();
  const out: SavedCardOption[] = [];
  for (const method of methods) {
    if (!method.savedCards?.length) continue;
    for (const c of method.savedCards) {
      if (seen.has(c.publicHash)) continue;
      seen.add(c.publicHash);
      out.push(c);
    }
  }
  return out;
}

export function mapCartForCheckout(body: unknown): CartViewModel | null {
  return mapCartResponse(body);
}

export function mapShippingMethods(body: unknown): ShippingMethodOption[] {
  const methods: ShippingMethodOption[] = [];

  for (const row of unwrapShipmentMethods(body)) {
    const m = asRecord(row);
    if (!m?.code) continue;

    let availableStores: ShippingMethodOption["availableStores"];
    if (Array.isArray(m.available_stores)) {
      availableStores = [];
      for (const s of m.available_stores as unknown[]) {
        const store = asRecord(s);
        if (!store) continue;
        const id = store.id ?? store.store_id;
        const name = store.name ?? store.store_name;
        if (id == null || !name) continue;
        availableStores.push({ id: normalizeId(id, 0), name: String(name) });
      }
    }

    methods.push({
      code: String(m.code),
      title: String(
        m.english_name ?? m.arabic_name ?? m.title ?? m.method_title ?? m.code
      ),
      price: Number(m.amount ?? m.price ?? 0),
      enabled: m.status !== false,
      ...(availableStores && availableStores.length > 0 ? { availableStores } : {}),
    });
  }

  return methods;
}

export function mapShippingAddressResponse(body: unknown): {
  cart: CartViewModel | null;
  paymentMethods: PaymentMethodOption[];
} {
  const root = asRecord(body);
  const data = asRecord(root?.data ?? body);
  const totals = data?.totals ?? data;
  const paymentRaw = data?.payment_methods ?? data?.paymentMethods;

  return {
    cart: mapCartResponse(totals ?? data),
    paymentMethods: mapPaymentMethods(paymentRaw ?? []),
  };
}

export function parseOrderId(body: unknown): string | null {
  const root = asRecord(body);
  const data = root?.data ?? body;

  if (typeof data === "string" || typeof data === "number") {
    return String(data);
  }

  const record = asRecord(data);
  const id =
    record?.order_id ??
    record?.orderId ??
    record?.increment_id ??
    root?.order_id;
  return id != null ? String(id) : null;
}
