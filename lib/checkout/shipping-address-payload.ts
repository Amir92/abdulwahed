/** Build Magento `addressInformation` body for `POST /cart/shippingaddress` (legacy parity). */

import { isStorePickupMethod } from "@/lib/checkout/store-pickup";

export type MagentoAddressInput = Record<string, unknown>;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function normalizeTelephone(telephone: unknown): string {
  const digits = String(telephone ?? "").replace(/\D/g, "");
  const lastNine = digits.slice(-9);
  return lastNine ? `966${lastNine}` : "966500000000";
}

function normalizeRegionId(value: unknown): number | string | undefined {
  if (value == null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : String(value);
}

/**
 * Legacy only sends a flat address (see `handleShippingAddress` / checkout `useEffect`).
 * Spreading the full Magento row breaks shipping (nested `region`, `custom_attributes`, etc.).
 */
export function normalizeAddressForShipping(
  address: MagentoAddressInput,
  email?: string
): MagentoAddressInput {
  const regionRec = asRecord(address.region);
  const region =
    typeof address.region === "string"
      ? address.region
      : String(regionRec?.region ?? regionRec?.region_code ?? "");

  const streetRaw = address.street;
  const street = Array.isArray(streetRaw)
    ? streetRaw.map((line) => String(line))
    : [String(streetRaw ?? "")];

  const normalized: MagentoAddressInput = {
    region,
    region_id: normalizeRegionId(address.region_id ?? regionRec?.region_id),
    country_id: address.country_id ?? "SA",
    street,
    postcode: address.postcode ?? "10577",
    city: address.city,
    firstname: address.firstname,
    lastname: address.lastname,
    telephone: address.telephone,
  };

  if (email) normalized.email = email;

  return normalized;
}

export function buildShippingAddressPayload(
  address: MagentoAddressInput,
  shippingMethodCode: string,
  options?: { storeId?: number | string; email?: string; location?: { lat: number; lng: number } }
): Record<string, unknown> {
  const normalized = normalizeAddressForShipping(address, options?.email);

  const now = new Date();
  const date = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

  const baseAddress = {
    ...normalized,
    street: Array.isArray(normalized.street) ? normalized.street : [String(normalized.street ?? "")],
    country_id: normalized.country_id ?? "SA",
    postcode: normalized.postcode ?? "10577",
    telephone: normalizeTelephone(normalized.telephone),
  };

  const shipping_address: Record<string, unknown> = { ...baseAddress };
  delete shipping_address.save_in_address_book;

  const isPickup = isStorePickupMethod(shippingMethodCode);

  const extension_attributes: Record<string, unknown> = {};
  if (isPickup && options?.storeId != null) {
    extension_attributes.am_pickup = {
      store_id: options.storeId,
      date,
      time_from: now.getTime() + 3 * 60 * 60 * 1000,
      time_to: now.getTime() + 4 * 60 * 60 * 1000,
    };
  }
  if (options?.location) {
    extension_attributes.latitude = options.location.lat;
    extension_attributes.longitude = options.location.lng;
  }

  return {
    addressInformation: {
      shipping_address,
      billing_address: { ...baseAddress },
      shipping_carrier_code: isPickup ? shippingMethodCode.split("_")[0] : "tablerate",
      shipping_method_code: isPickup ? shippingMethodCode.split("_")[0] : "bestway",
      ...(Object.keys(extension_attributes).length > 0 ? { extension_attributes } : {}),
    },
  };
}

export function parseCheckoutApiError(body: unknown): string | null {
  const root = asRecord(body);
  if (!root) return null;

  const err = asRecord(root.error);
  if (err?.message) return String(err.message);

  const data = asRecord(root.data);
  if (data?.message) return String(data.message);
  if (root.message) return String(root.message);

  return null;
}
