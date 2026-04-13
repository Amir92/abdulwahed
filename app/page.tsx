import { HeaderV2 } from "@/components/header-v2"
import { CategoryNav } from "@/components/category-nav"
import { BottomNav } from "@/components/bottom-nav"
import { Hero } from "@/components/hero"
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
import { PromoBanner } from "@/components/promo-banner"

const cameraProducts = [
  { id: 1, name: "Canon EOS R5 Mark II Body", price: 14999, originalPrice: 16999, rating: 4.9, reviews: 87, image: "/images/plp/mirrorless/canon-r5ii.jpg", badge: "Flagship", href: "/cameras/mirrorless" },
  { id: 2, name: "Sony Alpha A7IV Body", price: 8999, originalPrice: 9999, rating: 4.8, reviews: 189, image: "/images/plp/mirrorless/sony-a7iv.jpg", href: "/cameras/mirrorless" },
  { id: 3, name: "Nikon Z8 Mirrorless Body", price: 13999, originalPrice: 15499, rating: 4.9, reviews: 112, image: "/images/plp/mirrorless/nikon-z8.jpg", href: "/cameras/mirrorless" },
  { id: 4, name: "Canon RF 24-70mm f/2.8L IS USM", price: 8499, originalPrice: 9299, rating: 4.8, reviews: 58, image: "/images/brands/canon-rf2470.jpg", href: "/cameras/brands/canon" },
  { id: 5, name: "Fujifilm X100VI", price: 5999, originalPrice: 6499, rating: 4.9, reviews: 234, image: "/images/plp/mirrorless/fujifilm-x100vi.jpg", badge: "Trending", href: "/cameras/mirrorless" },
  { id: 6, name: "Canon EOS R50 Kit", price: 2999, originalPrice: 3499, rating: 4.6, reviews: 287, image: "/images/plp/mirrorless/canon-r50.jpg", badge: "Best Value", href: "/cameras/brands/canon" },
]

const coffeeProducts = [
  { id: 20, name: "DeLonghi Magnifica Evo", price: 2299, originalPrice: 2799, rating: 4.8, reviews: 122, image: "/images/home/prod-delonghi-evo.jpg", badge: "Best Seller" },
  { id: 21, name: "DeLonghi Dedica Arte", price: 749, originalPrice: 899, rating: 4.5, reviews: 331, image: "/images/home/prod-delonghi-dedica.jpg" },
  { id: 22, name: "DeLonghi Eletta Explore", price: 4299, originalPrice: 4799, rating: 4.6, reviews: 56, image: "/images/home/prod-delonghi-eletta.jpg", badge: "Premium" },
  { id: 23, name: "DeLonghi La Specialista", price: 2999, originalPrice: 3499, rating: 4.7, reviews: 89, image: "/images/home/prod-delonghi-dedica.jpg" },
  { id: 24, name: "DeLonghi Dinamica Plus", price: 3599, originalPrice: 3999, rating: 4.6, reviews: 45, image: "/images/home/prod-delonghi-evo.jpg" },
  { id: 25, name: "DeLonghi Rivelia", price: 4999, rating: 4.8, reviews: 12, image: "/images/home/prod-delonghi-eletta.jpg", badge: "New" },
]

const vacuumProducts = [
  { id: 30, name: "Dyson V15 Detect", price: 2049, originalPrice: 2499, rating: 4.7, reviews: 127, image: "/images/home/prod-dyson-v15.jpg", badge: "Best Seller" },
  { id: 31, name: "Dyson V12 Detect Slim", price: 1799, originalPrice: 1999, rating: 4.6, reviews: 89, image: "/images/home/prod-dyson-v15.jpg" },
  { id: 32, name: "Dyson V8 Absolute", price: 1199, originalPrice: 1499, rating: 4.5, reviews: 234, image: "/images/home/prod-dyson-v15.jpg", badge: "Value Pick" },
  { id: 33, name: "Dyson Outsize Plus", price: 2799, originalPrice: 3199, rating: 4.8, reviews: 34, image: "/images/home/prod-dyson-v15.jpg" },
  { id: 34, name: "Dyson Gen5detect", price: 2999, rating: 4.9, reviews: 18, image: "/images/home/prod-dyson-v15.jpg", badge: "Latest" },
  { id: 35, name: "Dyson V11 Torque Drive", price: 1599, originalPrice: 1899, rating: 4.6, reviews: 156, image: "/images/home/prod-dyson-v15.jpg" },
]

const personalCareProducts = [
  { id: 40, name: "Dyson Airwrap Multi-Styler", price: 1899, originalPrice: 2199, rating: 4.8, reviews: 119, image: "/images/home/prod-dyson-airwrap.jpg", badge: "Best Seller" },
  { id: 41, name: "Dyson Supersonic Hair Dryer", price: 1599, originalPrice: 1799, rating: 4.7, reviews: 234, image: "/images/home/prod-dyson-airwrap.jpg" },
  { id: 42, name: "Dyson Corrale Straightener", price: 1499, originalPrice: 1699, rating: 4.6, reviews: 89, image: "/images/home/prod-dyson-airwrap.jpg" },
  { id: 43, name: "Dyson Airstrait", price: 1799, rating: 4.8, reviews: 23, image: "/images/home/prod-dyson-airwrap.jpg", badge: "New" },
  { id: 44, name: "Philips OneBlade Pro", price: 299, originalPrice: 349, rating: 4.4, reviews: 456, image: "/images/home/prod-dyson-airwrap.jpg" },
  { id: 45, name: "Braun Series 9 Pro", price: 1299, originalPrice: 1499, rating: 4.7, reviews: 78, image: "/images/home/prod-dyson-airwrap.jpg" },
]

const lightingProducts = [
  { id: 50, name: "Godox LA200D Daylight LED", price: 899, originalPrice: 1099, rating: 4.6, reviews: 143, image: "/images/home/prod-godox-led.jpg", badge: "Popular" },
  { id: 51, name: "Godox LA300R K1 RGB LED", price: 1299, originalPrice: 1499, rating: 4.7, reviews: 25, image: "/images/home/prod-godox-k1.jpg" },
  { id: 52, name: "Godox AD400Pro Flash", price: 1599, originalPrice: 1899, rating: 4.8, reviews: 67, image: "/images/home/prod-godox-led.jpg" },
  { id: 53, name: "Godox SL150III", price: 699, originalPrice: 799, rating: 4.5, reviews: 89, image: "/images/home/prod-godox-led.jpg" },
  { id: 54, name: "Aputure 600d Pro", price: 4999, rating: 4.9, reviews: 34, image: "/images/home/prod-godox-led.jpg", badge: "Pro" },
  { id: 55, name: "Nanlite Forza 300B", price: 2499, originalPrice: 2799, rating: 4.7, reviews: 45, image: "/images/home/prod-godox-led.jpg" },
]

const kitchenProducts = [
  { id: 60, name: "Kenwood Chef Stand Mixer", price: 1599, originalPrice: 1899, rating: 4.5, reviews: 78, image: "/images/home/prod-kenwood-mixer.jpg" },
  { id: 61, name: "Ninja Air Fryer Max XL", price: 549, originalPrice: 649, rating: 4.7, reviews: 312, image: "/images/home/cat-airfryer.jpg", badge: "Best Seller" },
  { id: 62, name: "KitchenAid Artisan Mixer", price: 2199, originalPrice: 2499, rating: 4.8, reviews: 156, image: "/images/home/prod-kenwood-mixer.jpg" },
  { id: 63, name: "Philips Airfryer XXL", price: 899, originalPrice: 1099, rating: 4.6, reviews: 234, image: "/images/home/cat-airfryer.jpg" },
  { id: 64, name: "Vitamix E310 Blender", price: 1799, rating: 4.9, reviews: 89, image: "/images/home/cat-blender.jpg", badge: "Premium" },
  { id: 65, name: "Braun MultiQuick 9", price: 499, originalPrice: 599, rating: 4.5, reviews: 167, image: "/images/home/cat-blender.jpg" },
]

const airPurifierProducts = [
  { id: 70, name: "Dyson Purifier Big+Quiet", price: 3499, rating: 4.7, reviews: 23, image: "/images/home/prod-dyson-purifier.jpg", badge: "New" },
  { id: 71, name: "Dyson Purifier Hot+Cool", price: 2799, originalPrice: 3199, rating: 4.8, reviews: 67, image: "/images/home/prod-dyson-purifier.jpg" },
  { id: 72, name: "Dyson Purifier Cool", price: 1999, originalPrice: 2299, rating: 4.6, reviews: 123, image: "/images/home/prod-dyson-purifier.jpg" },
  { id: 73, name: "Dyson Humidify+Cool", price: 2499, originalPrice: 2799, rating: 4.5, reviews: 45, image: "/images/home/prod-dyson-purifier.jpg" },
  { id: 74, name: "Philips Air Purifier 3000i", price: 1299, originalPrice: 1499, rating: 4.4, reviews: 89, image: "/images/home/prod-dyson-purifier.jpg" },
  { id: 75, name: "Xiaomi Air Purifier 4 Pro", price: 699, originalPrice: 799, rating: 4.3, reviews: 234, image: "/images/home/prod-dyson-purifier.jpg", badge: "Value" },
]

export default function Home2Page() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />
      <CategoryNav />

      <main className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
        {/* Hero with side banners */}
        <Hero />

        {/* Shop by Category */}
        <CategoryGrid />

        {/* Flash Deals */}
        <FlashDeals />

        {/* Top Sellers */}
        <TopSellers />

        {/* Cameras & Photography */}
        <ProductSection title="Cameras & Photography" products={cameraProducts} />

        {/* Mid-page Banner 1 */}
        <PromoBanner
          image="/images/home/banner-midpage.jpg"
          title="Up to 30% Off on Premium Appliances"
          subtitle="Limited Time Offer"
          cta="Shop Now"
          href="#"
        />

        {/* Coffee Machines */}
        <ProductSection title="Coffee Machines" products={coffeeProducts} />

        {/* Vacuum Cleaners */}
        <ProductSection title="Vacuum Cleaners" products={vacuumProducts} />

        {/* Brand Partners with Logos */}
        <BrandShowcase />

        {/* Personal Care */}
        <ProductSection title="Personal Care" products={personalCareProducts} />

        {/* Mid-page Banner 2 */}
        <PromoBanner
          image="/images/home/hero-dyson.jpg"
          title="Dyson Technology Sale"
          subtitle="Exclusive Deals"
          cta="Explore Dyson"
          href="#"
        />

        {/* Studio Lighting */}
        <ProductSection title="Studio & Video Lighting" products={lightingProducts} />

        {/* Deal of the Day */}
        <DealOfDay />

        {/* Kitchen Appliances */}
        <ProductSection title="Kitchen Appliances" products={kitchenProducts} />

        {/* Air Purifiers */}
        <ProductSection title="Air Purifiers & Climate" products={airPurifierProducts} />

        {/* Promo Grid */}
        <PromoGrid />

        {/* New Arrivals */}
        <NewArrivals />

        {/* Recently Viewed */}
        <RecentlyViewed />

        {/* Newsletter */}
        <Newsletter />
      </main>

      <Footer />

      <BottomNav />
    </div>
  )
}
