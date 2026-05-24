import { HeaderV2 } from "@/components/header-v2"
import { Footer } from "@/components/footer"
import { ProductGallery } from "@/components/pdp/product-gallery"
import { ProductDetails } from "@/components/pdp/product-details"
import { BuyBox } from "@/components/pdp/buy-box"
import { RelatedProducts } from "@/components/pdp/related-products"
import { Bestsellers } from "@/components/pdp/bestsellers"
import { Breadcrumbs } from "@/components/pdp/breadcrumbs"
import { FrequentlyBought } from "@/components/pdp/frequently-bought"
import { WhatsInBox } from "@/components/pdp/whats-in-box"
import { WhyBuyFromUs } from "@/components/pdp/why-buy-from-us"
import { QASection } from "@/components/pdp/qa-section"
import { CustomerPhotos } from "@/components/pdp/customer-photos"
import { SamplePhotos } from "@/components/pdp/sample-photos"
import { ComparisonTable } from "@/components/pdp/comparison-table"
import { VideoReview } from "@/components/pdp/video-review"
import { StickyCartBar } from "@/components/pdp/sticky-cart-bar"
import { MobileCartBar } from "@/components/pdp/mobile-cart-bar"
import { RecentlyViewed } from "@/components/pdp/recently-viewed"
import { ConsultationCTA } from "@/components/pdp/consultation-cta"
import { SectionNav } from "@/components/pdp/section-nav"
import { CompleteYourKit } from "@/components/pdp/complete-your-kit"
import { LensVsLens } from "@/components/pdp/lens-vs-lens"
import { RegionalAvailability } from "@/components/pdp/regional-availability"
import { ServiceCenters } from "@/components/pdp/service-centers"
import { NotifyPriceDrop } from "@/components/pdp/notify-price-drop"
import { DescriptionSection } from "@/components/pdp/description-section"
import { SpecificationsSection } from "@/components/pdp/specifications-section"
import { ReviewsSection } from "@/components/pdp/reviews-section"
import { CompatibilitySection } from "@/components/pdp/compatibility-section"

const description = `The Canon RF 24-70mm F2.8L IS USM is a professional-grade standard zoom lens designed for Canon's full-frame mirrorless RF-mount cameras. It is the go-to lens for wedding, portrait, landscape, and event photographers who demand sharp results in any condition.

With a constant f/2.8 maximum aperture, this lens performs beautifully in low-light environments and delivers gorgeous background blur for portraits. The built-in 5-stop Optical Image Stabilizer allows you to shoot sharp handheld images and smooth video even in challenging conditions.

The Nano USM autofocus motor provides blazing-fast, near-silent focusing, making it ideal for both still photography and cinematic video work. Combined with Canon's Dual Pixel CMOS AF II, you get precise and reliable subject tracking.

Built to professional standards, the lens body is weather-sealed against dust and moisture, and features fluorine coatings on the front and rear elements to repel water, dirt, and fingerprints. The customizable control ring lets you adjust aperture, ISO, or exposure compensation directly from the lens.`

const specs = [
  { label: "Mount", value: "Canon RF" },
  { label: "Focal Length", value: "24-70mm" },
  { label: "Maximum Aperture", value: "f/2.8" },
  { label: "Minimum Aperture", value: "f/22" },
  { label: "Lens Construction", value: "21 elements in 15 groups" },
  { label: "Diaphragm Blades", value: "9 (circular)" },
  { label: "Minimum Focus Distance", value: "0.21m (wide) / 0.38m (tele)" },
  { label: "Image Stabilization", value: "5 stops (up to 8 with IBIS)" },
  { label: "Autofocus Motor", value: "Nano USM" },
  { label: "Filter Size", value: "82mm" },
  { label: "Weight", value: "900g" },
  { label: "Dimensions", value: "88.5 x 125.7mm" },
  { label: "Weather Sealing", value: "Yes" },
  { label: "Fluorine Coating", value: "Front & rear elements" },
  { label: "Control Ring", value: "Customizable" },
  { label: "Warranty", value: "3 Years Official Canon Warranty" },
]

const reviews = [
  {
    name: "Ahmed K.",
    date: "Jan 15, 2026",
    rating: 5,
    title: "The best zoom lens I have ever owned",
    body: "Sharp edge to edge, fast autofocus, and the IS is a game changer. I shoot weddings every weekend and this lens never lets me down. Worth every riyal.",
    helpful: 24,
    verified: true,
    photos: [
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=200&fit=crop",
      "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=200&h=200&fit=crop",
    ],
  },
  {
    name: "Sarah M.",
    date: "Dec 28, 2025",
    rating: 5,
    title: "Incredible for portraits and events",
    body: "Upgraded from the EF version and the RF is noticeably sharper. The control ring is so convenient for quick aperture adjustments. The f/2.8 bokeh is dreamy.",
    helpful: 18,
    verified: true,
    photos: [
      "https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=200&h=200&fit=crop",
    ],
  },
  {
    name: "Omar R.",
    date: "Dec 10, 2025",
    rating: 4,
    title: "Great lens, a bit heavy",
    body: "Image quality is outstanding and the IS works really well. My only minor complaint is the weight when paired with the R5, but that is the trade-off for professional glass.",
    helpful: 11,
    verified: true,
  },
  {
    name: "Fatima A.",
    date: "Nov 22, 2025",
    rating: 5,
    title: "Perfect for video work",
    body: "The Nano USM is whisper quiet. I use this for documentary work and it is the ideal focal range. Focus breathing is minimal. Highly recommend for filmmakers.",
    helpful: 15,
    verified: false,
  },
]

const ratingBreakdown = [118, 16, 5, 2, 1]

const relatedProducts = [
  {
    id: 101,
    name: "Canon RF 70-200mm F2.8L IS USM",
    price: 11499,
    originalPrice: 12999,
    rating: 4.9,
    reviews: 98,
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=400&h=400&fit=crop",
  },
  {
    id: 102,
    name: "Canon RF 15-35mm F2.8L IS USM",
    price: 9799,
    originalPrice: 10999,
    rating: 4.7,
    reviews: 76,
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=400&h=400&fit=crop",
  },
  {
    id: 103,
    name: "Canon EOS R6 Mark II Body",
    price: 9499,
    originalPrice: 10999,
    rating: 4.9,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop",
    badge: "Popular",
  },
  {
    id: 104,
    name: "Canon EOS R5 Body",
    price: 15999,
    rating: 4.9,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
  },
  {
    id: 105,
    name: "Canon Speedlite EL-5",
    price: 1999,
    originalPrice: 2199,
    rating: 4.6,
    reviews: 54,
    image: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?w=400&h=400&fit=crop",
  },
  {
    id: 106,
    name: "Canon RF 50mm F1.2L USM",
    price: 9699,
    rating: 4.8,
    reviews: 120,
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=400&h=400&fit=crop",
  },
]

/** Replace with real PDP SKU from product API when v2 PDP is wired. */
const PDP_DEMO_SKU = "5002699"

export default function ProductPage() {
  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />
      <SectionNav />
      <main className="mx-auto max-w-[1440px] py-6 px-4 lg:px-6">
        {/* Breadcrumbs */}
        <div id="product-top" />
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Cameras", href: "#" },
            { label: "Lenses", href: "#" },
            { label: "Canon RF 24-70mm F2.8L IS USM" },
          ]}
        />

        {/* ===== ZONE 1: DECIDE (Above the fold) ===== */}
        <div id="product-top" className="mt-6 grid gap-6 lg:grid-cols-[520px_1fr_320px] xl:gap-8 xl:grid-cols-[580px_1fr_340px]">
          <ProductGallery />
          <ProductDetails />
          <BuyBox sku={PDP_DEMO_SKU} />
        </div>

        {/* ===== ZONE 2: CROSS-SELL (While intent is high) ===== */}
        <div id="cross-sell" className="mt-14 space-y-10">
          <FrequentlyBought />
          <CompleteYourKit />
        </div>

        {/* ===== ZONE 3: EDUCATE (Justify the price) ===== */}
        <div className="mt-14 space-y-10">
          <DescriptionSection description={description} />
          <SpecificationsSection specs={specs} />
          <CompatibilitySection />
          <WhatsInBox />
        </div>

        {/* ===== ZONE 4: PROVE IT (Visual proof) ===== */}
        <div className="mt-14 space-y-10">
          <div id="sample-photos">
            <SamplePhotos />
          </div>
          <div id="video-reviews">
            <VideoReview />
          </div>
        </div>

        {/* ===== ZONE 5: COMPARE (Help decide) ===== */}
        <div id="comparison" className="mt-14 space-y-10">
          <LensVsLens />
          <ComparisonTable />
        </div>

        {/* ===== ZONE 6: SOCIAL PROOF (Build confidence) ===== */}
        <div id="reviews" className="mt-14 space-y-10">
          <ReviewsSection
            reviews={reviews}
            rating={4.9}
            totalReviews={234}
            ratingBreakdown={ratingBreakdown}
          />
          <CustomerPhotos />
        </div>

        {/* ===== ZONE 7: REMOVE DOUBT (Handle objections) ===== */}
        <div className="mt-14 space-y-10">
          <div id="qa-section">
            <QASection />
          </div>
        </div>

        {/* ===== ZONE 7: TRUST (After-sales confidence) ===== */}
        <div id="why-buy" className="mt-14 space-y-10">
          <WhyBuyFromUs />
          <ServiceCenters />
          <RegionalAvailability />
        </div>

        {/* ===== ZONE 8: LAST PUSH (Re-engage hesitant) ===== */}
        <div className="mt-14 space-y-10">
          <NotifyPriceDrop />
          <ConsultationCTA />
        </div>

        {/* ===== ZONE 9: KEEP BROWSING (Don't lose them) ===== */}
        <div className="mt-14 space-y-10">
          <Bestsellers />
          <RelatedProducts products={relatedProducts} />
          <RecentlyViewed />
        </div>
      </main>

      {/* Sticky Cart Bar */}
      <StickyCartBar sku={PDP_DEMO_SKU} />
      <MobileCartBar sku={PDP_DEMO_SKU} />

      <Footer />
    </div>
  )
}
