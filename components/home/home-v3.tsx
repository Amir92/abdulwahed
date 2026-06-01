/** Home page layout — edit this file for Variant 3 (`/home-v3`). */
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

type HomeV3Props = {
  categoryHrefs: CategoryHrefs;
};

export function HomeV3({ categoryHrefs }: HomeV3Props) {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
        <Hero categoryHrefs={categoryHrefs} />
        <CategoryGrid categoryHrefs={categoryHrefs} iconSet="genai" />
        <HomePromoGrid
          categoryHrefs={categoryHrefs}
          equalColumns={{
            left: {
              href: categoryHrefs.photography,
              image: "/images/home/banner-promo-cameras-v3.jpg",
              imageAlt: "Capture Beyond Reality — Canon precision, power, perfection",
            },
            center: {
              href: categoryHrefs.personalCare,
              image: "/images/home/banner-promo-personal-care-v3.jpg",
              imageAlt: "Personal Care — Care for you, every day",
            },
            right: {
              href: categoryHrefs.coffeeMakersGrinders,
              image: "/images/home/banner-promo-delonghi-v3.jpg",
              imageAlt: "De'Longhi coffee machines — Better coffee, every day",
            },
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
