import type { CustomerRegion } from "@/lib/checkout/map-checkout-data";
import type { NationalAddressFormData } from "@/lib/addresses/types";

const EN_ALIASES: Record<string, string[]> = {
  riyadh: ["riyadh", "ar riyadh", "الرياض", "riyad"],
  jeddah: ["jeddah", "jiddah", "جدة", "jeddah"],
  dammam: ["dammam", "الدمام", "ad dammam"],
  mecca: ["mecca", "makkah", "مكة"],
  medina: ["medina", "madinah", "المدينة"],
  khobar: ["khobar", "al khobar", "الخبر"],
};

function norm(value: string): string {
  return value.trim().toLowerCase();
}

function regionTexts(region: CustomerRegion): string[] {
  return [region.name, region.title ?? ""].map(norm).filter(Boolean);
}

function matchesAlias(query: string, region: CustomerRegion): boolean {
  const q = norm(query);
  if (!q) return false;

  for (const text of regionTexts(region)) {
    if (text === q || text.includes(q) || q.includes(text)) return true;
  }

  for (const aliases of Object.values(EN_ALIASES)) {
    const queryHitsAlias = aliases.some((a) => q.includes(a) || a.includes(q));
    if (!queryHitsAlias) continue;
    if (regionTexts(region).some((text) => aliases.some((a) => text.includes(a) || a.includes(text)))) {
      return true;
    }
  }
  return false;
}

/** Riyadh metro bounding box (covers Al Olaya etc.). */
function isRiyadhMetro(lat: number, lng: number): boolean {
  return lat >= 24.35 && lat <= 25.25 && lng >= 46.35 && lng <= 47.25;
}

function isJeddahMetro(lat: number, lng: number): boolean {
  return lat >= 21.2 && lat <= 21.9 && lng >= 39.0 && lng <= 39.5;
}

function isDammamMetro(lat: number, lng: number): boolean {
  return lat >= 26.2 && lat <= 26.6 && lng >= 49.9 && lng <= 50.3;
}

export function resolveRegionFromCoordinates(
  lat: number,
  lng: number,
  regions: CustomerRegion[]
): CustomerRegion | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const metroKey = isRiyadhMetro(lat, lng)
    ? "riyadh"
    : isJeddahMetro(lat, lng)
      ? "jeddah"
      : isDammamMetro(lat, lng)
        ? "dammam"
        : null;

  if (!metroKey) return null;

  const aliases = EN_ALIASES[metroKey] ?? [];
  const match = regions.find((r) =>
    regionTexts(r).some((text) => aliases.some((a) => text.includes(a) || a.includes(text)))
  );
  if (match) return match;

  // Known Magento region id for Riyadh from legacy constants.
  if (metroKey === "riyadh") {
    return regions.find((r) => String(r.id) === "1101") ?? null;
  }

  return null;
}

export function resolveRegionForCityName(
  query: string,
  regions: CustomerRegion[]
): CustomerRegion | null {
  const q = norm(query);
  if (!q) return null;

  const exact = regions.find((r) => regionTexts(r).some((text) => text === q));
  if (exact) return exact;

  const partial = regions.find((r) => matchesAlias(query, r));
  return partial ?? null;
}

export function resolveRegionForAddress(
  form: Pick<
    NationalAddressFormData,
    "city" | "district" | "lat" | "lng" | "regionId" | "regionName"
  >,
  regions: CustomerRegion[]
): CustomerRegion | null {
  if (form.regionId != null && form.regionName) {
    return { id: form.regionId, name: form.regionName };
  }

  const fromCoords = resolveRegionFromCoordinates(form.lat, form.lng, regions);
  if (fromCoords) return fromCoords;

  for (const candidate of [form.city, form.district]) {
    const match = resolveRegionForCityName(candidate, regions);
    if (match) return match;
  }

  return null;
}
