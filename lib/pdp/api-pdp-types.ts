/** Shared PDP API view types (safe to import from client components). */

export type ApiBreadcrumbItem = { label: string; href?: string };

export type ApiOfferRow = {
  id: string;
  title: string;
  body?: string | null;
  iconName?: string | null;
  couponCode?: string | null;
  copyEnabled?: boolean;
  expiresAt?: string | null;
  style?: {
    background_color?: string;
    text_color?: string;
    border_color?: string;
  };
};

export type ApiTrustPill = {
  title: string;
  subtitle?: string | null;
  style?: { background_color?: string; text_color?: string; border_color?: string };
};

export type ApiBenefitRow = { title: string; subtitle?: string | null };

export type ApiFulfillmentRow = { title: string; subtitle?: string | null };

export type ApiPaymentRow = {
  name: string;
  label: string;
  description?: string | null;
  paymentType?: string;
  displaySection?: string;
  color?: string | null;
};

export type ApiProductDetailsView = {
  productName: string;
  skuLine: string;
  rating: {
    average: number;
    count?: number;
    boughtRecent?: string | null;
  } | null;
  offers: ApiOfferRow[];
  trustPills: ApiTrustPill[];
  keyFeatures: {
    title: string;
    items: string[];
    ctaLabel: string | null;
    ctaHref: string;
  } | null;
  compatibilityChips: {
    sectionTitle: string;
    models: string[];
    subtitle: string | null;
    moreHref: string;
    moreLabel: string;
  } | null;
  miniSpecs: { label: string; value: string }[];
};

export type ApiBuyBoxView = {
  sku: string;
  price: {
    amount: number;
    original_amount: number;
    currency: string;
    tax_label?: string | null;
    discount_amount?: number;
    discount_percentage?: number;
  } | null;
  fulfillment: ApiFulfillmentRow[];
  payment: {
    title: string;
    featured: ApiPaymentRow[];
    secondary: ApiPaymentRow[];
  } | null;
  trustBanner: ApiTrustPill | null;
};
