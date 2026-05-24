import { getLocale } from "next-intl/server"

import { Header } from "@/components/header"
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs"
import { HeroCarousel } from "@/components/hero-carousel"
import { TrustStrip } from "@/components/trust-strip"
import { TrendingSearches } from "@/components/trending-searches"
import { CategoryGrid } from "@/components/category-grid"
import { FlashDeals } from "@/components/flash-deals"
import { TopSellers } from "@/components/top-sellers"
import { PromoGrid } from "@/components/promo-grid"
import { DealOfDay } from "@/components/deal-of-day"
import { ProductSection } from "@/components/product-section"
import { NewArrivals } from "@/components/new-arrivals"
import { BrandShowcase } from "@/components/brand-showcase"
import { RecentlyViewed } from "@/components/recently-viewed"
import { Newsletter } from "@/components/newsletter"
import { Footer } from "@/components/footer"

const cameraProducts = [
  {
    id: 1,
    name: "Canon EOS R5 Mark II Body",
    price: 14999,
    originalPrice: 16999,
    rating: 4.9,
    reviews: 87,
    image: "/images/plp/mirrorless/canon-r5ii.jpg",
    badge: "Flagship",
    href: "/cameras/mirrorless",
  },
  {
    id: 2,
    name: "Sony Alpha A7IV Body",
    price: 8999,
    originalPrice: 9999,
    rating: 4.8,
    reviews: 189,
    image: "/images/plp/mirrorless/sony-a7iv.jpg",
    href: "/cameras/mirrorless",
  },
  {
    id: 3,
    name: "Nikon Z8 Mirrorless Body",
    price: 13999,
    originalPrice: 15499,
    rating: 4.9,
    reviews: 112,
    image: "/images/plp/mirrorless/nikon-z8.jpg",
    href: "/cameras/mirrorless",
  },
  {
    id: 4,
    name: "Canon RF 24-70mm f/2.8L IS USM",
    price: 8499,
    originalPrice: 9299,
    rating: 4.8,
    reviews: 58,
    image: "/images/brands/canon-rf2470.jpg",
    href: "/cameras/brands/canon",
  },
  {
    id: 5,
    name: "Fujifilm X100VI",
    price: 5999,
    originalPrice: 6499,
    rating: 4.9,
    reviews: 234,
    image: "/images/plp/mirrorless/fujifilm-x100vi.jpg",
    badge: "Trending",
    href: "/cameras/mirrorless",
  },
  {
    id: 6,
    name: "Canon EOS R50 + RF-S 18-45mm Kit",
    price: 2999,
    originalPrice: 3499,
    rating: 4.6,
    reviews: 287,
    image: "/images/plp/mirrorless/canon-r50.jpg",
    badge: "Best Value",
    href: "/cameras/brands/canon",
  },
]

const homeProducts = [
  {
    id: 7,
    name: "DeLonghi Magnifica Evo",
    price: 2299,
    originalPrice: 2799,
    rating: 4.8,
    reviews: 122,
    image: "/images/home/prod-delonghi-evo.jpg",
    badge: "Best Seller",
  },
  {
    id: 8,
    name: "Dyson V15 Detect Cordless Vacuum",
    price: 2049,
    originalPrice: 2499,
    rating: 4.7,
    reviews: 127,
    image: "/images/home/prod-dyson-v15.jpg",
  },
  {
    id: 9,
    name: "DeLonghi Dedica Arte Espresso",
    price: 749,
    originalPrice: 899,
    rating: 4.5,
    reviews: 331,
    image: "/images/home/prod-delonghi-dedica.jpg",
  },
  {
    id: 10,
    name: "DeLonghi Eletta Explore",
    price: 4299,
    originalPrice: 4799,
    rating: 4.6,
    reviews: 56,
    image: "/images/home/prod-delonghi-eletta.jpg",
  },
  {
    id: 11,
    name: "Dyson Purifier Big+Quiet",
    price: 3499,
    rating: 4.7,
    reviews: 7,
    image: "/images/home/prod-dyson-purifier.jpg",
    badge: "New",
  },
  {
    id: 12,
    name: "Kenwood Chef Stand Mixer",
    price: 1599,
    originalPrice: 1899,
    rating: 4.5,
    reviews: 18,
    image: "/images/home/prod-kenwood-mixer.jpg",
  },
]

export default async function HomePage() {
  const locale = await getLocale()
  const categoryHrefs = await getCategoryHrefs(locale)

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Trust Strip - below header */}
      <TrustStrip />

      <main className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
        {/* 1. Hero Carousel with real product images */}
        <HeroCarousel />

        {/* 2. Trending searches pills */}
        <TrendingSearches />

        {/* 3. Category Grid with product thumbnails */}
        <CategoryGrid categoryHrefs={categoryHrefs} />

        {/* 4. Flash Deals with real products and stock bars */}
        <FlashDeals />

        {/* 5. Top Sellers from real sales data */}
        <TopSellers />

        {/* 6. Promo Grid with real imagery */}
        <PromoGrid />

        {/* 7. Deal of the Day - multiple products with selector */}
        <DealOfDay />

        {/* 8. Camera Products */}
        <ProductSection title="Cameras & Photography" products={cameraProducts} />

        {/* 9. New Arrivals */}
        <NewArrivals />

        {/* 10. Official Brand Partners with real images */}
        <BrandShowcase />

        {/* 11. Home & Kitchen Products */}
        <ProductSection title="Home & Kitchen" products={homeProducts} />

        {/* 12. Recently Viewed with real product images */}
        <RecentlyViewed />

        {/* 13. Newsletter */}
        <Newsletter />
      </main>

      <Footer />
    </div>
  )
}
