import "server-only";

import type {
  ApiBenefitRow,
  ApiBreadcrumbItem,
  ApiBuyBoxView,
  ApiFulfillmentRow,
  ApiOfferRow,
  ApiPaymentRow,
  ApiProductDetailsView,
  ApiTrustPill,
} from "@/lib/pdp/api-pdp-types";
import { mapCompatibilityFromTestApi, mapSpecsFromTestApi, type TestApiProduct } from "@/lib/pdp/test-product-api";

export type {
  ApiBreadcrumbItem,
  ApiOfferRow,
  ApiTrustPill,
  ApiBenefitRow,
  ApiFulfillmentRow,
  ApiPaymentRow,
  ApiProductDetailsView,
  ApiBuyBoxView,
} from "@/lib/pdp/api-pdp-types";

function formatMoney(amount: number, currency: string): string {
  const formatted = amount.toLocaleString("en-SA", { maximumFractionDigits: 2 });
  if (currency === "SAR") return `\u20c1 ${formatted}`;
  return `${formatted} ${currency}`;
}

/** Long description markdown, or null to hide the description block. */
export { buildApiDescriptionMarkdown } from "@/lib/pdp/test-product-api";

function isHiddenPdpCategory(name: string, slug?: string): boolean {
  const n = name.toLowerCase();
  const s = (slug ?? "").toLowerCase();
  return n === "category-v2" || s.startsWith("category-v2");
}

export function buildApiBreadcrumbItems(product: TestApiProduct, homeHref: string): ApiBreadcrumbItem[] {
  const items: ApiBreadcrumbItem[] = [{ label: "Home", href: homeHref }];
  const cats = product.categories ?? [];
  for (const c of cats) {
    const name = c.name?.trim();
    if (!name) continue;
    const slug = c.slug?.trim();
    if (isHiddenPdpCategory(name, slug)) continue;
    items.push({
      label: name,
      href: slug ? `${homeHref}/#cat-${encodeURIComponent(slug)}` : undefined,
    });
  }
  items.push({ label: product.name });
  return items;
}

export function mapApiOffers(product: TestApiProduct): ApiOfferRow[] {
  const list = product.offers ?? [];
  return list
    .filter((o) => o.is_active !== false && (o.title?.trim() || o.description))
    .map((o, i) => ({
      id: String(o.external_id ?? i),
      title: o.title?.trim() ?? "",
      body: o.description ?? null,
      iconName: o.icon_name ?? null,
      couponCode: o.coupon_code ?? null,
      copyEnabled: Boolean(o.copy_enabled),
      expiresAt: o.expires_at ?? null,
      style: o.style,
    }))
    .filter((r) => r.title.length > 0 || Boolean(r.body?.trim()?.length));
}

export function mapApiTrustSignals(product: TestApiProduct): ApiTrustPill[] {
  return (product.trust_signals ?? [])
    .map((t) => ({
      title: t.title?.trim() ?? "",
      subtitle: t.subtitle ?? null,
      style: t.style,
    }))
    .filter((t) => t.title.length > 0);
}

export function mapApiBenefits(product: TestApiProduct): ApiBenefitRow[] {
  return (product.benefits ?? [])
    .map((b) => ({
      title: b.title?.trim() ?? "",
      subtitle: b.subtitle ?? null,
    }))
    .filter((b) => b.title.length > 0);
}

export function mapApiFulfillment(product: TestApiProduct): ApiFulfillmentRow[] {
  const raw = product.fulfillment_options;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((r) => ({
      title: r.title?.trim() ?? "",
      subtitle: r.subtitle ?? null,
    }))
    .filter((r) => r.title.length > 0);
}

export function mapApiPaymentOptions(product: TestApiProduct): {
  title: string;
  featured: ApiPaymentRow[];
  secondary: ApiPaymentRow[];
} | null {
  const po = product.payment_options;
  const title = po?.title?.trim() || "Payment Options";
  const items = po?.items ?? [];
  const active = items.filter((p) => p.is_active !== false && p.name);
  if (active.length === 0) return null;
  const mapped: ApiPaymentRow[] = active.map((p) => ({
    name: String(p.name ?? ""),
    label: String(p.label ?? p.name ?? ""),
    description: p.description ?? null,
    paymentType: p.payment_type,
    displaySection: p.display_section,
    color: p.color ?? null,
  }));
  const featured = mapped.filter((m) => m.displaySection === "featured" || m.paymentType === "bnpl");
  const secondary = mapped.filter(
    (m) => m.displaySection === "secondary" || m.paymentType === "card" || m.paymentType === "wallet"
  );
  return {
    title,
    featured: featured.length > 0 ? featured : mapped.filter((m) => m.paymentType === "bnpl"),
    secondary: secondary.length > 0 ? secondary : [],
  };
}

/** Tamara uses /3, other BNPL uses /4 for `{amount}`. */
export function formatPaymentRowDescription(row: ApiPaymentRow, price: TestApiProduct["price"]): string {
  const raw = row.description ?? "";
  if (!raw) return "";
  if (!price) return raw.replace(/\{amount\}/g, "—");
  const cur = price.currency || "SAR";
  const n = row.name.toLowerCase();
  const amt = n.includes("tamara")
    ? formatMoney(price.amount / 3, cur)
    : formatMoney(price.amount / 4, cur);
  return raw.replace(/\{amount\}/g, amt);
}

export function formatPaymentRowLabel(row: ApiPaymentRow, price: TestApiProduct["price"]): string {
  const raw = row.label ?? "";
  if (!raw.includes("{amount}")) return raw;
  if (!price) return raw.replace(/\{amount\}/g, "—");
  const cur = price.currency || "SAR";
  const n = row.name.toLowerCase();
  const amt = n.includes("tamara")
    ? formatMoney(price.amount / 3, cur)
    : formatMoney(price.amount / 4, cur);
  return raw.replace(/\{amount\}/g, amt);
}

export function buildApiProductDetailsProps(
  product: TestApiProduct,
  opts?: { hideCompatibilityChips?: boolean }
): ApiProductDetailsView {
  const specs = mapSpecsFromTestApi(product);
  const compatibilityGroups = mapCompatibilityFromTestApi(product).filter((g) => g.models.length > 0);
  const flatCompat = compatibilityGroups.flatMap((g) => g.models);
  const compatSubtitle = product.compatibility?.subtitle?.trim() || null;
  const compatCta = product.compatibility?.cta;
  const offers = mapApiOffers(product);
  const trust = mapApiTrustSignals(product);
  const keyItems = product.key_features?.items?.map((i) => i.value.trim()).filter(Boolean) ?? [];
  const keyTitle = product.key_features?.title?.trim() || "Key Features";
  const keyCta = product.key_features?.cta;
  const rs = product.rating_summary;
  const rating =
    rs?.average != null && Number.isFinite(rs.average)
      ? {
          average: rs.average,
          count: rs.count,
          boughtRecent: rs.bought_recent_label?.trim() || null,
        }
      : null;

  return {
    productName: product.name,
    skuLine: product.sku?.trim() ? `SKU ${product.sku.trim()}` : "",
    rating,
    offers,
    trustPills: trust,
    keyFeatures:
      keyItems.length > 0
        ? {
            title: keyTitle,
            items: keyItems,
            ctaLabel: keyCta?.label?.trim() || null,
            ctaHref: keyCta?.href?.trim() || "#description",
          }
        : null,
    compatibilityChips:
      opts?.hideCompatibilityChips || flatCompat.length === 0
        ? null
        : {
            sectionTitle: product.compatibility?.title?.trim() || "Compatible With",
            models: flatCompat.slice(0, 24),
            subtitle: compatSubtitle,
            moreHref: compatCta?.href?.trim() || "#compatibility-full",
            moreLabel: compatCta?.label?.trim() || "View full compatibility list",
          },
    miniSpecs: specs,
  };
}

function buildApiBuyBoxExtras(product: TestApiProduct): {
  fulfillment: ApiFulfillmentRow[];
  payment: ReturnType<typeof mapApiPaymentOptions>;
  trustBanner: ApiTrustPill | null;
} {
  const trust = mapApiTrustSignals(product);
  return {
    fulfillment: mapApiFulfillment(product),
    payment: mapApiPaymentOptions(product),
    trustBanner: trust[0] ?? null,
  };
}

export function buildApiBuyBoxView(product: TestApiProduct): ApiBuyBoxView {
  const extras = buildApiBuyBoxExtras(product);
  return {
    sku: product.sku,
    price: product.price ?? null,
    fulfillment: extras.fulfillment,
    payment: extras.payment,
    trustBanner: extras.trustBanner,
  };
}
