import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";

import { HeaderV2 } from "@/components/header-v2";
import { Footer } from "@/components/footer";
import { ProductGallery } from "@/components/pdp/product-gallery";
import { ApiProductDetails } from "@/components/pdp/api-product-details";
import { ApiBuyBox } from "@/components/pdp/api-buy-box";
import { Breadcrumbs } from "@/components/pdp/breadcrumbs";
import { WhatsInBox } from "@/components/pdp/whats-in-box";
import { WhyBuyFromUs } from "@/components/pdp/why-buy-from-us";
import { QASection } from "@/components/pdp/qa-section";
import { VideoReview } from "@/components/pdp/video-review";
import { StickyCartBar } from "@/components/pdp/sticky-cart-bar";
import { MobileCartBar } from "@/components/pdp/mobile-cart-bar";
import { ServiceCenters } from "@/components/pdp/service-centers";
import { DescriptionSection } from "@/components/pdp/description-section";
import { SpecificationsSection } from "@/components/pdp/specifications-section";
import { CompatibilitySection } from "@/components/pdp/compatibility-section";
import { SectionNav, type SectionNavItem } from "@/components/pdp/section-nav";
import { routing } from "@/i18n/routing";
import { getPdpApiBaseUrl } from "@/lib/env/public";
import {
  buildApiBreadcrumbItems,
  buildApiBuyBoxView,
  buildApiProductDetailsProps,
  mapApiBenefits,
} from "@/lib/pdp/api-pdp-view";
import { fetchPdpProductBySlug, fetchPdpProductIndex } from "@/lib/pdp/pdp-api";
import {
  buildApiDescriptionMarkdown,
  mapCompatibilityFromTestApi,
  mapFaqToQAItems,
  mapGalleryUrlsFromTestApi,
  mapPrimaryProductImages,
  mapServiceCentersFromTestApi,
  mapSpecsFromTestApi,
  mapVideosForVideoReview,
  type TestApiProduct,
} from "@/lib/pdp/test-product-api";

/** New slugs not in the last build still render on first request. */
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];

  for (const locale of routing.locales) {
    const products = await fetchPdpProductIndex(locale);
    for (const { slug } of products) {
      if (slug?.trim()) {
        params.push({ locale, slug: slug.trim() });
      }
    }
  }

  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const res = await fetchPdpProductBySlug(slug, locale);
  if (!res.ok) {
    notFound();
  }
  return {
    title: res.data.name,
    description: res.data.description?.slice(0, 160) ?? undefined,
  };
}

function buildGalleryImages(product: TestApiProduct, assetOrigin: string): string[] {
  const primary = mapPrimaryProductImages(product, assetOrigin);
  const gallery = mapGalleryUrlsFromTestApi(product, assetOrigin);
  return [...new Set([...primary, ...gallery])];
}

export default async function ProductPage({ params }: PageProps) {
  const { slug, locale: localeParam } = await params;
  const trimmed = slug?.trim();
  if (!trimmed) notFound();

  const locale =
    localeParam === "ar" || localeParam === "en" ? localeParam : await getLocale();
  const acceptLanguage = locale === "ar" ? "ar" : "en";
  const home = `/${locale}`;

  const res = await fetchPdpProductBySlug(trimmed, acceptLanguage);
  if (!res.ok) notFound();

  const product = res.data;
  const apiBase = getPdpApiBaseUrl();
  const galleryImages = buildGalleryImages(product, apiBase);
  const specs = mapSpecsFromTestApi(product);
  const compatibilityGroups = mapCompatibilityFromTestApi(product).filter((g) => g.models.length > 0);
  const pkgRows = product.package_contents?.items ?? [];
  const showWhatsInBox = pkgRows.length > 0;
  const qaItems = mapFaqToQAItems(product);
  const videoItems = mapVideosForVideoReview(product);
  const serviceRows = mapServiceCentersFromTestApi(product);
  const descriptionMd = buildApiDescriptionMarkdown(product);
  const benefits = mapApiBenefits(product);

  const detailsView = buildApiProductDetailsProps(product, {
    hideCompatibilityChips: compatibilityGroups.length > 0,
  });
  const buyBoxView = buildApiBuyBoxView(product);
  const breadcrumbItems = buildApiBreadcrumbItems(product, home);

  const showWhyBuyZone = benefits.length > 0 || serviceRows.length > 0;

  const sectionNavItems: SectionNavItem[] = [{ id: "product-top", label: "Overview" }];
  if (descriptionMd) sectionNavItems.push({ id: "description", label: "Description" });
  if (specs.length > 0) sectionNavItems.push({ id: "specifications", label: "Specs" });
  if (compatibilityGroups.length > 0) {
    sectionNavItems.push({ id: "compatibility-full", label: "Compatibility" });
  }
  if (showWhatsInBox) sectionNavItems.push({ id: "whats-in-box", label: "In the box" });
  if (videoItems.length > 0) sectionNavItems.push({ id: "video-reviews", label: "Videos" });
  if (qaItems.length > 0) sectionNavItems.push({ id: "qa-section", label: "Q&A" });
  if (showWhyBuyZone) sectionNavItems.push({ id: "why-buy", label: "Why Us" });

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />
      <SectionNav sections={sectionNavItems} />
      <main className="mx-auto max-w-[1440px] py-6 px-4 lg:px-6">
        <div id="product-top" />
        <Breadcrumbs homeHref={home} items={breadcrumbItems} />

        <div className="mt-6 grid gap-6 lg:grid-cols-[520px_1fr_320px] xl:gap-8 xl:grid-cols-[580px_1fr_340px]">
          <ProductGallery mode="api" images={galleryImages} productName={product.name} />
          <ApiProductDetails view={detailsView} />
          <ApiBuyBox view={buyBoxView} />
        </div>

        <div className="mt-14 space-y-10">
          {descriptionMd ? <DescriptionSection hideAplus description={descriptionMd} /> : null}
          {specs.length > 0 ? <SpecificationsSection specs={specs} /> : null}
          {compatibilityGroups.length > 0 ? (
            <CompatibilitySection groups={compatibilityGroups} />
          ) : null}
          {showWhatsInBox ? (
            <WhatsInBox
              title={product.package_contents?.title?.trim() || undefined}
              subtitle={
                product.package_contents?.subtitle?.trim()
                  ? product.package_contents.subtitle.trim()
                  : null
              }
              rows={pkgRows}
            />
          ) : null}
        </div>

        <div className="mt-14 space-y-10">
          {videoItems.length > 0 ? (
            <div id="video-reviews">
              <VideoReview
                title={product.videos?.title}
                subtitle={product.videos?.subtitle}
                videos={videoItems}
              />
            </div>
          ) : null}
        </div>

        {qaItems.length > 0 ? (
          <div className="mt-14 space-y-10">
            <div id="qa-section">
              <QASection title={product.faq?.title} subtitle={product.faq?.subtitle} items={qaItems} />
            </div>
          </div>
        ) : null}

        {showWhyBuyZone ? (
          <div id="why-buy" className="mt-14 space-y-10">
            <WhyBuyFromUs apiCards={benefits} />
            {serviceRows.length > 0 ? (
              <ServiceCenters
                title={product.service_centers?.title}
                subtitle={product.service_centers?.subtitle}
                centers={serviceRows}
              />
            ) : null}
          </div>
        ) : null}
      </main>

      <StickyCartBar
        sku={product.sku}
        summary={{
          title: product.name,
          imageUrl: galleryImages[0] ?? null,
          price: product.price ?? null,
          ratingAverage: product.rating_summary?.average,
        }}
      />
      <MobileCartBar sku={product.sku} />

      <Footer />
    </div>
  );
}
