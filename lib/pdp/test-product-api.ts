import "server-only";

import type { QAItem } from "@/components/pdp/qa-section";
import type { VideoReviewItem } from "@/components/pdp/video-review";
import { getPdpApiBaseUrl } from "@/lib/env/public";
import { fetchPdpProductBySlug as fetchPdpProductBySlugCached } from "@/lib/pdp/pdp-api";

/** Loose shape for `GET /api/product?slug=` (localhost test API). */
export type TestApiProduct = {
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  images: unknown[];
  categories: { name?: string; slug?: string }[];
  specifications?: {
    title?: string | null;
    items?: { attribute: string; value: string; is_featured?: boolean }[];
  };
  compatibility?: {
    title?: string;
    subtitle?: string;
    secondary_title?: string;
    groups?: {
      title: string;
      items?: { name: string | null; is_featured?: boolean; is_linked_product?: boolean; product?: unknown }[];
    }[];
    cta?: { label?: string | null; href?: string | null; target?: string };
  };
  package_contents?: {
    title?: string | null;
    subtitle?: string | null;
    items?: { name: string; quantity: number }[];
  };
  gallery?: {
    title?: string;
    subtitle?: string;
    items?: {
      title?: string;
      category_title?: string;
      image?: { url: string; formats?: { medium?: { url: string }; small?: { url: string } } } | null;
    }[];
  };
  service_centers?: {
    title?: string;
    subtitle?: string;
    items?: {
      name: string;
      address?: string;
      phone_number?: string;
      working_hours?: string;
      city?: { name?: string };
      location?: { latitude?: number; longitude?: number };
    }[];
  };
  key_features?: {
    title?: string;
    items?: { value: string }[];
    cta?: { label?: string | null; href?: string | null; target?: string };
  };
  price?: {
    amount: number;
    original_amount: number;
    currency: string;
    tax_label?: string | null;
    discount_amount?: number;
    discount_percentage?: number;
  };
  videos?: {
    title?: string;
    subtitle?: string;
    items?: {
      video_id: string;
      title: string;
      platform?: string;
      channel_name?: string;
      view_count?: string;
      duration?: string;
    }[];
  };
  faq?: {
    title?: string;
    subtitle?: string;
    items?: {
      author?: string;
      question: string;
      answer: string;
      author_role?: string;
      published_on?: string;
      helpful_count?: number;
    }[];
  };
  offers?: {
    title?: string;
    description?: string | null;
    coupon_code?: string | null;
    copy_enabled?: boolean;
    expires_at?: string | null;
    terms_and_conditions?: string | null;
    is_active?: boolean;
    icon_name?: string | null;
    offer_type?: string;
    style?: { background_color?: string; text_color?: string; border_color?: string };
  }[];
  trust_signals?: {
    title?: string;
    subtitle?: string | null;
    icon?: unknown;
    style?: { background_color?: string; text_color?: string; border_color?: string };
  }[];
  benefits?: {
    title?: string;
    subtitle?: string | null;
    icon?: unknown;
    style?: { background_color?: string; text_color?: string; border_color?: string };
  }[];
  fulfillment_options?: { title?: string; subtitle?: string | null }[];
  payment_options?: {
    title?: string;
    items?: {
      name: string;
      label?: string;
      description?: string | null;
      is_active?: boolean;
      color?: string | null;
      payment_type?: string;
      display_section?: string;
    }[];
  };
  related_products?: { title?: string; subtitle?: string; items?: unknown[] };
  bundle?: {
    title?: string;
    items?: unknown[];
    save_amount_label?: string;
    add_to_cart_label?: string;
    bundle_price_label?: string;
  };
  /** Optional aggregate rating when backend exposes it */
  rating_summary?: {
    average?: number;
    count?: number;
    bought_recent_label?: string | null;
  };
};

/** Cached PDP document fetch (ISR / tag revalidation). */
export async function fetchTestProductBySlug(
  slug: string,
  acceptLanguage: string
): Promise<{ ok: true; data: TestApiProduct } | { ok: false; status: number; body: string }> {
  return fetchPdpProductBySlugCached(slug, acceptLanguage);
}

/** Uncached fetch for debugging or smoke tests. */
export async function fetchTestProductBySlugUncached(
  slug: string,
  acceptLanguage: string
): Promise<{ ok: true; data: TestApiProduct } | { ok: false; status: number; body: string }> {
  const base = getPdpApiBaseUrl();
  const url = `${base}/api/product?slug=${encodeURIComponent(slug)}`;
  const res = await fetch(url, {
    headers: { "Accept-Language": acceptLanguage },
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    return { ok: false, status: res.status, body: text.slice(0, 2000) };
  }
  try {
    const data = JSON.parse(text) as TestApiProduct;
    return { ok: true, data };
  } catch {
    return { ok: false, status: res.status, body: text.slice(0, 2000) };
  }
}

export function resolvePdpTestAssetUrl(path: string, assetOrigin: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const origin = assetOrigin.replace(/\/+$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function mapSpecsFromTestApi(product: TestApiProduct): { label: string; value: string }[] {
  const items = product.specifications?.items ?? [];
  return items.map((row) => ({ label: row.attribute, value: row.value }));
}

export function mapCompatibilityFromTestApi(
  product: TestApiProduct
): { category: string; models: string[] }[] {
  const groups = product.compatibility?.groups ?? [];
  return groups.map((g) => ({
    category: g.title,
    models: (g.items ?? []).map((i) => i.name).filter((n): n is string => Boolean(n && String(n).trim())),
  }));
}

export function mapPackageContentsFromTestApi(product: TestApiProduct): {
  title: string;
  subtitle: string;
  items: { name: string; quantity: number }[];
} {
  const pc = product.package_contents;
  return {
    title: pc?.title ?? "What's in the Box",
    subtitle:
      pc?.subtitle ?? "Every item is factory-sealed with original Canon packaging and accessories.",
    items: pc?.items ?? [],
  };
}

type PdpMediaImage = {
  url?: string;
  formats?: {
    medium?: { url?: string };
    small?: { url?: string };
    thumbnail?: { url?: string };
  };
};

function pickBestPdpImageUrl(img: PdpMediaImage | null | undefined): string | null {
  if (!img?.url) return null;
  return img.formats?.medium?.url ?? img.formats?.small?.url ?? img.url;
}

export function mapGalleryUrlsFromTestApi(product: TestApiProduct, assetOrigin: string): string[] {
  const items = product.gallery?.items ?? [];
  const urls: string[] = [];
  for (const row of items) {
    const best = pickBestPdpImageUrl(row.image);
    if (!best) continue;
    urls.push(resolvePdpTestAssetUrl(best, assetOrigin));
  }
  return urls;
}

export function mapPrimaryProductImages(product: TestApiProduct, assetOrigin: string): string[] {
  if (!Array.isArray(product.images)) return [];
  const out: string[] = [];
  for (const entry of product.images) {
    if (typeof entry === "string") {
      out.push(resolvePdpTestAssetUrl(entry, assetOrigin));
      continue;
    }
    const row = entry as { url?: string; image?: PdpMediaImage };
    const nested = pickBestPdpImageUrl(row.image);
    if (nested) {
      out.push(resolvePdpTestAssetUrl(nested, assetOrigin));
      continue;
    }
    if (row.url) out.push(resolvePdpTestAssetUrl(row.url, assetOrigin));
  }
  return out;
}

export function buildApiDescriptionMarkdown(product: TestApiProduct): string | null {
  if (product.description?.trim()) return product.description.trim();
  const lines = product.key_features?.items?.map((i) => `• ${i.value}`) ?? [];
  if (lines.length === 0) return null;
  return ["**Key features**", "", ...lines].join("\n");
}

export function buildDescriptionFromTestApi(product: TestApiProduct): string {
  return buildApiDescriptionMarkdown(product) ?? "";
}

export function mapServiceCentersFromTestApi(product: TestApiProduct): {
  name: string;
  address: string;
  phone: string;
  hours: string;
  distance: string;
}[] {
  const items = product.service_centers?.items ?? [];
  return items.map((s) => ({
    name: s.name,
    address: s.address ?? "",
    phone: s.phone_number ?? "",
    hours: s.working_hours ?? "",
    distance: s.city?.name ? `City: ${s.city.name}` : "—",
  }));
}

export function mapFaqToQAItems(product: TestApiProduct): QAItem[] {
  return (product.faq?.items ?? []).map((row, i) => ({
    id: i + 1,
    question: row.question,
    answer: row.answer,
    answeredBy: row.author?.trim() || "Support",
    date: row.published_on
      ? new Date(row.published_on).toLocaleDateString("en-SA", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
    helpful: row.helpful_count ?? 0,
    isOfficial: row.author_role === "official",
  }));
}

export function mapVideosForVideoReview(product: TestApiProduct): VideoReviewItem[] {
  return (product.videos?.items ?? []).map((v, i) => {
    const thumb =
      v.platform === "youtube" && v.video_id
        ? `https://i.ytimg.com/vi/${v.video_id}/hqdefault.jpg`
        : "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=640&h=360&fit=crop";
    return {
      id: i + 1,
      title: v.title,
      channel: v.channel_name ?? "",
      youtubeId: v.video_id,
      duration: v.duration ?? "",
      views: v.view_count ?? "",
      thumbnail: thumb,
    };
  });
}
