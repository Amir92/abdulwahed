import type { NationalAddressFormData, AddressLabel } from "@/lib/addresses/types";
import { resolveRegionForAddress } from "@/lib/addresses/resolve-region";
import type { CustomerRegion } from "@/lib/checkout/map-checkout-data";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Legacy `PUT /customer/address` expects 9-digit mobile without country code. */
export function normalizeSaudiPhoneForAddressSave(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("966")) return digits.slice(3, 12);
  if (digits.startsWith("00966")) return digits.slice(5, 14);
  return digits.slice(-9);
}

/** Legacy national address short code: 4 letters + 4 digits (e.g. RYNE6846). */
export function normalizeNationalAddressId(shortCode: string): string {
  const cleaned = shortCode.replace(/\s/g, "").toUpperCase();
  const strict = cleaned.match(/^([A-Z]{4})(\d{4})$/);
  if (strict) return `${strict[1]}${strict[2]}`;

  const letters = cleaned.replace(/[^A-Z]/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (letters.length >= 4 && digits.length >= 4) {
    return `${letters.slice(0, 4)}${digits.slice(-4)}`;
  }
  return cleaned;
}

export function isValidNationalAddressId(shortCode: string): boolean {
  return /^[A-Z]{4}\d{4}$/.test(normalizeNationalAddressId(shortCode));
}

export function isValidSaudiMobileForAddress(phone: string): boolean {
  const nine = normalizeSaudiPhoneForAddressSave(phone);
  return /^(5)(5|0|3|6|4|9|1|8|7)\d{7}$/.test(nine);
}

export function splitFullName(name: string): { firstname: string; lastname: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstname: "Customer", lastname: "." };
  if (parts.length === 1) return { firstname: parts[0], lastname: "." };
  return { firstname: parts[0], lastname: parts.slice(1).join(" ") };
}

export function getNationalAddressId(magento: Record<string, unknown>): string {
  const attrs = magento.custom_attributes;
  if (Array.isArray(attrs)) {
    for (const row of attrs) {
      const attr = asRecord(row);
      if (attr?.attribute_code === "national_address_id" && attr.value != null) {
        return String(attr.value).trim();
      }
    }
  }
  const ext = asRecord(attrs);
  if (ext?.national_address_id != null) {
    return String(ext.national_address_id).trim();
  }
  return "";
}

function buildStreetLine(form: NationalAddressFormData): string {
  return [form.buildingNo, form.streetName, form.secondaryNo, form.unitNo, form.district]
    .filter((part) => part.trim().length > 0)
    .join(", ");
}

function parseStreetLine(streetRaw: unknown): Pick<
  NationalAddressFormData,
  "buildingNo" | "streetName" | "secondaryNo" | "unitNo" | "district"
> {
  const streetStr = Array.isArray(streetRaw)
    ? streetRaw.map((line) => String(line)).join(", ")
    : String(streetRaw ?? "");
  const parts = streetStr
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    buildingNo: parts[0] ?? "",
    streetName: parts[1] ?? parts[0] ?? "",
    secondaryNo: parts[2] ?? "",
    unitNo: parts[3] ?? "",
    district: parts[4] ?? parts[3] ?? "",
  };
}

export type BuildMagentoAddressOptions = {
  customerId?: number | string;
  addressId?: number | string;
  regionId?: number | string;
  regionName?: string;
  isDefault?: boolean;
  regions?: CustomerRegion[];
};

/** Legacy `PUT /customer/address` body shape (parity with `AddAddress.js`). */
export function buildMagentoAddressPayload(
  form: NationalAddressFormData,
  options: BuildMagentoAddressOptions = {}
): Record<string, unknown> {
  const { firstname, lastname } = splitFullName(form.name);
  const regions = options.regions ?? [];

  const matched =
    options.regionId != null && options.regionName
      ? { id: options.regionId, name: options.regionName }
      : resolveRegionForAddress(form, regions);

  if (!matched) {
    throw new Error("REGION_REQUIRED");
  }

  const regionId = matched.id;
  const regionName = matched.name;
  const streetLine = buildStreetLine(form);

  const payload: Record<string, unknown> = {
    ...(options.customerId != null ? { customer_id: options.customerId } : {}),
    firstname,
    lastname,
    street: [streetLine],
    city: regionName,
    region_id: regionId,
    region: {
      region_code: "",
      region: regionName,
      region_id: regionId,
    },
    country_id: "SA",
    postcode: "10577",
    telephone: normalizeSaudiPhoneForAddressSave(form.phone),
    custom_attributes: {
      national_address_id: normalizeNationalAddressId(form.shortCode),
    },
    default_shipping: Boolean(options.isDefault),
    default_billing: Boolean(options.isDefault),
  };

  if (options.addressId != null) {
    payload.id = options.addressId;
  }

  return payload;
}

export function magentoAddressToForm(
  magento: Record<string, unknown>,
  regions: CustomerRegion[] = []
): NationalAddressFormData {
  const first = String(magento.firstname ?? "");
  const last = String(magento.lastname ?? "");
  const streetParts = parseStreetLine(magento.street);
  const regionRec = asRecord(magento.region);
  const regionId = magento.region_id ?? regionRec?.region_id;
  const regionName = String(regionRec?.region ?? magento.city ?? "");
  const city = regionName;

  const ext = asRecord(magento.extension_attributes);
  const lat = Number(ext?.latitude ?? 24.7136);
  const lng = Number(ext?.longitude ?? 46.6753);

  const labelRaw = String(magento.address_label ?? "Home");
  const label: AddressLabel =
    labelRaw === "Work" || labelRaw === "Other" ? labelRaw : "Home";

  const phoneRaw = String(magento.telephone ?? "");
  const phoneDigits = phoneRaw.replace(/\D/g, "");
  const phone =
    phoneDigits.startsWith("966") && phoneDigits.length >= 12
      ? `+966 ${phoneDigits.slice(3, 5)} ${phoneDigits.slice(5, 8)} ${phoneDigits.slice(8)}`
      : phoneRaw;

  return {
    label,
    name: `${first} ${last}`.trim(),
    phone,
    shortCode: getNationalAddressId(magento),
    ...streetParts,
    city,
    postalCode: String(magento.postcode ?? ""),
    lat: Number.isFinite(lat) ? lat : 24.7136,
    lng: Number.isFinite(lng) ? lng : 46.6753,
    mapSynced: false,
    regionId: regionId != null ? (regionId as string | number) : undefined,
    regionName: regionName || undefined,
  };
}
