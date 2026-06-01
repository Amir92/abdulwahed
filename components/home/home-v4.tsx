/** Home page layout — edit this file for Variant 4 (`/home-v4`). */
import { HeaderV2 } from "@/components/header-v2";
import { Hero } from "@/components/hero";
import { CategoryGrid } from "@/components/category-grid";
import { HomePromoGrid } from "@/components/home-promo-grid";
import { FlashDeals } from "@/components/flash-deals";
import { TopSellers } from "@/components/top-sellers";
import { PromoGrid } from "@/components/promo-grid";
import { DealOfDay } from "@/components/deal-of-day";
import { ProductSection } from "@/components/product-section";
import { NewArrivals } from "@/components/new-arrivals";
import { BrandShowcase } from "@/components/brand-showcase";
import { RecentlyViewed } from "@/components/recently-viewed";
import { Newsletter } from "@/components/newsletter";
import { Footer } from "@/components/footer";
import { PromoBanner } from "@/components/promo-banner";
import type { CategoryHrefs } from "@/lib/catalog/category-hrefs-types";
import {
  airPurifierProducts,
  cameraProducts,
  coffeeProducts,
  kitchenProducts,
  lightingProducts,
  personalCareProducts,
  vacuumProducts,
} from "@/lib/home/mock-products";

type HomeV4Props = {
  categoryHrefs: CategoryHrefs;
};

export function HomeV4({ categoryHrefs }: HomeV4Props) {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
        <Hero categoryHrefs={categoryHrefs} />
        <CategoryGrid categoryHrefs={categoryHrefs} iconSet="v4" />
        <HomePromoGrid
          categoryHrefs={categoryHrefs}
          leftBanner={{
            image: "/images/home/banner-upgrade-home-v2.png",
            imageAlt: "Upgrade your home — Premium kitchen essentials",
          }}
          centerTopBanner={{
            href: categoryHrefs.floorCare,
            image: "/images/home/banner-promo-dyson-v2.jpg",
            imageAlt: "Dyson V15 and Airwrap — Powerful. Intelligent. Engineered for life.",
            aspectRatio: "1024 / 337",
          }}
          centerBottomLeftBanner={{
            href: categoryHrefs.photography,
            image: "/images/home/banner-promo-cameras-v4-mosaic.jpg",
            imageAlt: "Capture Beyond Reality — Canon precision, power, perfection",
            aspectRatio: "524 / 1024",
          }}
          centerBottomRightBanner={{
            href: categoryHrefs.personalCare,
            image: "/images/home/banner-promo-personal-care-v4-mosaic.jpg",
            imageAlt: "Personal Care — Care for you, every day",
            aspectRatio: "524 / 1024",
          }}
          rightBanner={{
            image: "/images/home/banner-promo-delonghi-v4-mosaic.jpg",
            imageAlt: "De'Longhi coffee machines — Better coffee, every day",
            aspectRatio: "308 / 526",
          }}
        />
        <FlashDeals />
        <TopSellers />
        <ProductSection title="Cameras & Photography" products={cameraProducts} />
        <PromoBanner
          image="/images/home/banner-midpage.jpg"
          title="Up to 30% Off on Premium Appliances"
          subtitle="Limited Time Offer"
          cta="Shop Now"
          href="#"
        />
        <ProductSection title="Coffee Machines" products={coffeeProducts} />
        <ProductSection title="Vacuum Cleaners" products={vacuumProducts} />
        <BrandShowcase />
        <ProductSection title="Personal Care" products={personalCareProducts} />
        <PromoBanner
          image="/images/home/hero-dyson.jpg"
          title="Dyson Technology Sale"
          subtitle="Exclusive Deals"
          cta="Explore Dyson"
          href="#"
        />
        <ProductSection title="Studio & Video Lighting" products={lightingProducts} />
        <DealOfDay />
        <ProductSection title="Kitchen Appliances" products={kitchenProducts} />
        <ProductSection title="Air Purifiers & Climate" products={airPurifierProducts} />
        <PromoGrid />
        <NewArrivals />
        <RecentlyViewed />
        <Newsletter />
      </main>

      <Footer />
    </div>
  );
}
