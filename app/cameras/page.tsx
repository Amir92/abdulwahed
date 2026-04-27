"use client"

import { useState, useRef, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { ProductCard } from "@/components/product-card"
import {
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Camera,
  Star,
  Zap,
  Users,
  Award,
  Video,
  Aperture,
  Mountain,
  Sparkles,
  BookOpen,
  Gift,
  Shield,
  Truck,
  Play,
  TrendingUp,
  Search,
  Timer,
  Package,
  Battery,
  Lightbulb,
  HardDrive,
  Briefcase,
  Check,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const stats = [
  { value: "250+", label: "Cameras in Stock" },
  { value: "12", label: "Premium Brands" },
  { value: "Up to 40%", label: "Off Select Models" },
  { value: "Same Day", label: "Delivery Available" },
]

const trustBadges = [
  { icon: Shield, title: "Authorized Dealer", desc: "Canon, Sony & Nikon" },
  { icon: Award, title: "3-Year Warranty", desc: "Official manufacturer" },
  { icon: Truck, title: "Free Shipping", desc: "Orders over &#x20C1; 500" },
  { icon: Users, title: "Expert Support", desc: "Camera specialists" },
]

const trendingSearches = [
  "Canon R5 II", "Sony A7CR", "Nikon Z50 II", "Fujifilm X100VI",
  "GoPro Hero 13", "Sony ZV-E10 II", "Canon R6 III", "DJI Osmo Action 5",
]

const cameraTypes = [
  {
    name: "Mirrorless",
    desc: "Compact bodies, cutting-edge autofocus, 8K video. The future of photography.",
    image: "/images/clp/type-mirrorless.jpg",
    count: 85,
    from: 2499,
    href: "/cameras/mirrorless",
    topProducts: ["Canon EOS R5 II", "Sony A7 IV", "Nikon Z8"],
  },
  {
    name: "DSLR",
    desc: "Proven optical viewfinders, legendary battery life, massive lens ecosystem.",
    image: "/images/clp/type-dslr.jpg",
    count: 42,
    from: 1899,
    href: "#",
    topProducts: ["Canon 5D Mark IV", "Nikon D850", "Canon 90D"],
  },
  {
    name: "Compact",
    desc: "Pocket-sized powerhouses for travel, street, and everyday shooting.",
    image: "/images/clp/type-compact.jpg",
    count: 38,
    from: 999,
    href: "#",
    topProducts: ["Sony RX100 VII", "Ricoh GR III", "Canon G7X III"],
  },
  {
    name: "Cinema",
    desc: "Professional filmmaking tools with RAW recording and modular designs.",
    image: "/images/clp/type-cinema.jpg",
    count: 18,
    from: 7999,
    href: "#",
    topProducts: ["Canon C70", "Sony FX30", "Blackmagic 6K"],
  },
  {
    name: "Action",
    desc: "Rugged, waterproof cameras for extreme sports and adventure.",
    image: "/images/clp/type-action.jpg",
    count: 24,
    from: 599,
    href: "#",
    topProducts: ["GoPro Hero 13", "DJI Osmo Action 5", "Insta360 X4"],
  },
  {
    name: "Instant",
    desc: "Print your memories on the spot. Fun, creative, and social.",
    image: "/images/clp/type-instant.jpg",
    count: 15,
    from: 299,
    href: "#",
    topProducts: ["Instax Mini 12", "Instax Wide 400", "Polaroid Now+"],
  },
]

const accessories = [
  { name: "Lenses", desc: "Zoom, prime, macro & more", image: "/images/clp/acc-lenses.jpg", count: 120, icon: Aperture },
  { name: "Bags & Cases", desc: "Backpacks, shoulder bags, hard cases", image: "/images/clp/acc-bags.jpg", count: 85, icon: Briefcase },
  { name: "Tripods & Stabilizers", desc: "Travel tripods, gimbals, monopods", image: "/images/clp/acc-tripods.jpg", count: 64, icon: Mountain },
  { name: "Lighting", desc: "Speedlites, LED panels, softboxes", image: "/images/clp/acc-lighting.jpg", count: 48, icon: Lightbulb },
  { name: "Memory Cards", desc: "SD, CFexpress, high-speed storage", image: "/images/clp/acc-memory.jpg", count: 36, icon: HardDrive },
  { name: "Batteries & Power", desc: "Extra batteries, grips, chargers", image: "/images/clp/acc-power.jpg", count: 42, icon: Battery },
]

const brands = [
  {
    name: "Canon",
    tagline: "Delighting You Always",
    desc: "From the legendary EOS R system to cinema cameras, Canon delivers excellence for creators at every level.",
    image: "/images/clp/brand-canon.jpg",
    products: 95,
    color: "#c4161c",
    latestRelease: "EOS R5 Mark II",
  },
  {
    name: "Sony",
    tagline: "Be Moved",
    desc: "Industry-leading autofocus, compact full-frame bodies, and groundbreaking video capabilities in the Alpha lineup.",
    image: "/images/clp/brand-sony.jpg",
    products: 78,
    color: "#000000",
    latestRelease: "A7CR",
  },
  {
    name: "Nikon",
    tagline: "At the Heart of the Image",
    desc: "The Z mount system brings optical excellence and robust build quality to mirrorless, with legendary Nikkor glass.",
    image: "/images/clp/brand-nikon.jpg",
    products: 62,
    color: "#ffd100",
    latestRelease: "Z8",
  },
]

const personas = [
  {
    title: "Beginner",
    icon: Sparkles,
    budget: "&#x20C1; 1,500 - 3,500",
    recommendation: "Entry mirrorless or DSLR with kit lens",
    features: ["Easy auto modes", "Guided shooting", "Wi-Fi sharing", "Lightweight body"],
    topPick: "Canon EOS R50",
  },
  {
    title: "Enthusiast",
    icon: Aperture,
    budget: "&#x20C1; 3,500 - 8,000",
    recommendation: "Mid-range mirrorless with fast autofocus",
    features: ["Advanced AF system", "Weather sealing", "4K 60fps video", "Dual card slots"],
    topPick: "Sony A6700",
  },
  {
    title: "Professional",
    icon: Award,
    budget: "&#x20C1; 8,000 - 18,000",
    recommendation: "Full-frame mirrorless with pro lens",
    features: ["Full-frame sensor", "8K video", "AI tracking AF", "Pro build quality"],
    topPick: "Canon EOS R5 II",
  },
  {
    title: "Content Creator",
    icon: Video,
    budget: "&#x20C1; 2,500 - 7,000",
    recommendation: "Vlog-friendly camera with flip screen",
    features: ["Flip screen", "Mic input", "Eye AF for selfie", "Stabilization"],
    topPick: "Sony ZV-E10 II",
  },
]

const videos = [
  { title: "Canon EOS R5 II - Full Review", channel: "Camera Expert", views: "1.2M", duration: "18:42", image: "/images/clp/video-review-r5.jpg" },
  { title: "Sony A7IV vs Canon R6 III - Which One?", channel: "Tech Shootout", views: "890K", duration: "22:15", image: "/images/clp/video-comparison.jpg" },
  { title: "Best Camera for Beginners in 2026", channel: "Photo Basics", views: "2.1M", duration: "14:30", image: "/images/clp/video-beginner.jpg" },
]

const newArrivals = [
  { name: "Canon EOS R5 Mark II", price: 16499, originalPrice: 17999, rating: 4.9, reviews: 45, image: "/images/clp/brand-canon.jpg", badge: "New" },
  { name: "Sony A7 IV", price: 9299, originalPrice: 10499, rating: 4.8, reviews: 234, image: "/images/clp/brand-sony.jpg", badge: "Bestseller" },
  { name: "Nikon Z8", price: 15499, originalPrice: 16999, rating: 4.9, reviews: 89, image: "/images/clp/brand-nikon.jpg", badge: "New" },
  { name: "Canon EOS R6 Mark III", price: 10999, rating: 4.8, reviews: 67, image: "/images/clp/brand-canon.jpg", badge: "New" },
  { name: "Sony A7C II", price: 7499, originalPrice: 7999, rating: 4.7, reviews: 156, image: "/images/clp/brand-sony.jpg" },
  { name: "Fujifilm X-T5", price: 6999, rating: 4.8, reviews: 198, image: "/images/clp/brand-nikon.jpg", badge: "Hot" },
  { name: "Canon EOS R8", price: 5999, originalPrice: 6499, rating: 4.7, reviews: 112, image: "/images/clp/brand-canon.jpg" },
  { name: "Sony ZV-E10 II", price: 3299, rating: 4.6, reviews: 342, image: "/images/clp/brand-sony.jpg", badge: "Vlogger Pick" },
]

const bestSellers = [
  { name: "Canon EOS R6 Mark II", price: 9499, originalPrice: 10999, rating: 4.9, reviews: 312, image: "/images/clp/brand-canon.jpg", badge: "Bestseller" },
  { name: "Sony A7 III", price: 5999, originalPrice: 7499, rating: 4.8, reviews: 1024, image: "/images/clp/brand-sony.jpg", badge: "-20%" },
  { name: "Nikon Z6 III", price: 8999, rating: 4.8, reviews: 187, image: "/images/clp/brand-nikon.jpg" },
  { name: "Canon EOS R50", price: 2999, originalPrice: 3499, rating: 4.6, reviews: 456, image: "/images/clp/brand-canon.jpg", badge: "Top Beginner" },
  { name: "GoPro Hero 13", price: 1899, rating: 4.5, reviews: 678, image: "/images/clp/brand-sony.jpg" },
  { name: "Fujifilm Instax Mini 12", price: 349, rating: 4.4, reviews: 892, image: "/images/clp/brand-nikon.jpg", badge: "Gift Idea" },
  { name: "Sony ZV-1 II", price: 3499, originalPrice: 3999, rating: 4.7, reviews: 234, image: "/images/clp/brand-sony.jpg" },
  { name: "Canon PowerShot V10", price: 1499, rating: 4.3, reviews: 167, image: "/images/clp/brand-canon.jpg" },
]

const dealBundles = [
  { title: "Wedding Starter Kit", desc: "Canon R6 II + RF 24-70mm f/2.8 + Speedlite", price: 14999, originalPrice: 18499, savings: 3500 },
  { title: "Travel Photographer Set", desc: "Sony A7C II + 28-60mm + Peak Design bag", price: 9499, originalPrice: 11999, savings: 2500 },
  { title: "Content Creator Bundle", desc: "Sony ZV-E10 II + 3 lenses + Rode Mic + Tripod", price: 5999, originalPrice: 7899, savings: 1900 },
]

const comparisonCameras = [
  { name: "Canon EOS R5 II", sensor: "Full-frame 45MP", video: "8K 30fps", af: "1053 points", weight: "738g", price: 16499 },
  { name: "Sony A7 IV", sensor: "Full-frame 33MP", video: "4K 60fps", af: "759 points", weight: "658g", price: 9299 },
  { name: "Nikon Z8", sensor: "Full-frame 45.7MP", video: "8K 30fps", af: "493 points", weight: "910g", price: 15499 },
]

const articles = [
  { title: "Best Cameras for Landscape Photography in 2026", category: "Buying Guide", image: "/images/clp/blog-landscape.jpg", readTime: "8 min read" },
  { title: "Mirrorless vs DSLR: Which Should You Buy?", category: "Comparison", image: "/images/clp/blog-mirrorless-vs-dslr.jpg", readTime: "12 min read" },
  { title: "Top Vlogging Cameras Under &#x20C1; 5,000", category: "Best Of", image: "/images/clp/blog-vlogging.jpg", readTime: "6 min read" },
]

/* ------------------------------------------------------------------ */
/*  COUNTDOWN TIMER                                                    */
/* ------------------------------------------------------------------ */

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 14, mins: 27, secs: 45 })

  useEffect(() => {
    const target = Date.now() + (3 * 24 * 60 * 60 + 14 * 60 * 60 + 27 * 60 + 45) * 1000
    const interval = setInterval(() => {
      const diff = Math.max(0, target - Date.now())
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const secs = Math.floor((diff % (1000 * 60)) / 1000)
      setTimeLeft({ days, hours, mins, secs })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center gap-2">
      {Object.entries(timeLeft).map(([key, val]) => (
        <div key={key} className="flex flex-col items-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500 text-lg font-bold text-white tabular-nums sm:h-12 sm:w-12 sm:text-xl">
            {String(val).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">{key}</span>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  SCROLL ROW                                                         */
/* ------------------------------------------------------------------ */

function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => {
    if (ref.current) ref.current.scrollBy({ left: dir * 320, behavior: "smooth" })
  }
  return (
    <div className="relative group/scroll">
      <div ref={ref} className="flex gap-5 overflow-x-auto pb-4 scrollbar-none scroll-smooth">
        {children}
      </div>
      <button
        onClick={() => scroll(-1)}
        className="absolute -left-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-border bg-card p-2.5 shadow-lg transition-all hover:scale-110 hover:bg-secondary group-hover/scroll:md:flex items-center justify-center"
        aria-label={`Scroll ${label} left`}
      >
        <ChevronLeft className="h-5 w-5 text-foreground" />
      </button>
      <button
        onClick={() => scroll(1)}
        className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-border bg-card p-2.5 shadow-lg transition-all hover:scale-110 hover:bg-secondary group-hover/scroll:md:flex items-center justify-center"
        aria-label={`Scroll ${label} right`}
      >
        <ChevronRight className="h-5 w-5 text-foreground" />
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function CamerasLandingPage() {
  const [activeBrand, setActiveBrand] = useState(0)
  const [hoveredType, setHoveredType] = useState<string | null>(null)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1">

        {/* ===== HERO ===== */}
        <section className="relative overflow-hidden bg-foreground">
          <div className="absolute inset-0">
            <img src="/images/clp/hero-cameras-v2.jpg" alt="Premium cameras collection" className="h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          </div>

          <div className="relative mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-16">
            <nav className="mb-6 flex items-center gap-2 text-sm text-white/50">
              <a href="/" className="hover:text-white transition-colors">Home</a>
              <ChevronRight className="h-3 w-3" />
              <span className="text-white">Cameras</span>
            </nav>

            <div className="max-w-2xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
                <Camera className="h-4 w-4" /> The Camera Destination
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl text-balance leading-[1.1]">
                Capture Every Moment
              </h1>
              <p className="mt-5 text-lg text-white/70 leading-relaxed max-w-lg">
                From your first camera to your dream setup. Explore 250+ cameras from the world{"'"}s most trusted brands, all with official warranty.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="#shop-by-type" className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:scale-105">
                  Shop All Cameras <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#buying-guide" className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20">
                  Help Me Choose
                </a>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-6">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="text-xl font-bold text-white lg:text-2xl">{s.value}</p>
                  <p className="mt-1 text-sm text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== TRUST BADGES ===== */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {trustBadges.map((b) => (
                <div key={b.title} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                    <b.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{b.title}</p>
                    <p className="text-xs text-muted-foreground">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== TRENDING NOW ===== */}
        <section className="border-b border-border bg-secondary/30">
          <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
            <div className="flex items-center gap-3 overflow-x-auto scrollbar-none">
              <div className="flex shrink-0 items-center gap-2 text-sm font-semibold text-foreground">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Trending:</span>
              </div>
              {trendingSearches.map((term) => (
                <a
                  key={term}
                  href="#"
                  className="shrink-0 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                >
                  <Search className="mr-1 inline h-3 w-3 text-muted-foreground" />
                  {term}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===== SHOP BY TYPE (with hover previews) ===== */}
        <section id="shop-by-type" className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Explore</p>
              <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Shop by Type</h2>
            </div>
            <a href="#" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex">
              View All Categories <ChevronRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cameraTypes.map((type) => (
              <a
                key={type.name}
                href={type.href}
                className="group relative overflow-hidden rounded-2xl bg-foreground"
                onMouseEnter={() => setHoveredType(type.name)}
                onMouseLeave={() => setHoveredType(null)}
              >
                <img
                  src={type.image}
                  alt={type.name}
                  className="h-64 w-full object-cover opacity-70 transition-all duration-500 group-hover:scale-105 group-hover:opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                {/* Hover preview products */}
                <div className={`absolute inset-x-0 top-4 flex justify-center gap-2 px-4 transition-all duration-300 ${hoveredType === type.name ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}`}>
                  {type.topProducts.map((p) => (
                    <span key={p} className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                      {p}
                    </span>
                  ))}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white">{type.name}</h3>
                      <p className="mt-1 text-sm text-white/60 line-clamp-2">{type.desc}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-all group-hover:bg-white/20 group-hover:scale-110">
                      <ArrowRight className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-xs text-white/50">
                    <span>{type.count} products</span>
                    <span className="h-1 w-1 rounded-full bg-white/30" />
                    <span>From &#x20C1; {type.from.toLocaleString()}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ===== COMPLETE YOUR SETUP - ACCESSORIES ===== */}
        <section className="bg-secondary/30">
          <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Complete Your Setup</p>
                <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Camera Accessories</h2>
                <p className="mt-2 max-w-lg text-muted-foreground">
                  Everything you need to start shooting -- from lenses and lighting to bags and memory cards.
                </p>
              </div>
              <a href="#" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex">
                Shop All Accessories <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {accessories.map((acc) => (
                <a
                  key={acc.name}
                  href="#"
                  className="group flex overflow-hidden rounded-xl border border-border bg-card transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="relative h-auto w-32 shrink-0 overflow-hidden sm:w-36">
                    <img
                      src={acc.image}
                      alt={acc.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-4">
                    <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                      <acc.icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{acc.name}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{acc.desc}</p>
                    <span className="mt-2 text-xs font-medium text-primary">{acc.count} products</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===== NEW ARRIVALS ===== */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Just Landed</p>
              <h2 className="text-3xl font-bold text-foreground lg:text-4xl">New Arrivals</h2>
            </div>
            <a href="#" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex">
              See All New <ChevronRight className="h-4 w-4" />
            </a>
          </div>
          <ScrollRow label="new arrivals">
            {newArrivals.map((p) => (
              <div key={p.name} className="w-[260px] flex-shrink-0">
                <ProductCard {...p} />
              </div>
            ))}
          </ScrollRow>
        </section>

        {/* ===== VIDEO SHOWCASE ===== */}
        <section className="bg-secondary/30">
          <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Watch & Learn</p>
                <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Video Reviews</h2>
                <p className="mt-2 text-muted-foreground">Expert reviews, unboxings, and comparisons to help you decide.</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {videos.map((v) => (
                <a key={v.title} href="#" className="group relative overflow-hidden rounded-2xl">
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={v.image}
                      alt={v.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition-all group-hover:scale-110 group-hover:bg-white/30">
                        <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                    {/* Duration badge */}
                    <span className="absolute bottom-3 right-3 rounded bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
                      {v.duration}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {v.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{v.channel}</span>
                      <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                      <span>{v.views} views</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===== BRAND SPOTLIGHTS (with Latest Release badge) ===== */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="mb-10 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Official Partner</p>
            <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Shop by Brand</h2>
          </div>

          <div className="mb-8 flex items-center justify-center gap-3">
            {brands.map((b, i) => (
              <button
                key={b.name}
                onClick={() => setActiveBrand(i)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${activeBrand === i
                    ? "bg-foreground text-background shadow-lg"
                    : "border border-border bg-card text-foreground hover:border-primary/30"
                  }`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="grid lg:grid-cols-2">
              <div className="relative h-72 overflow-hidden lg:h-auto lg:min-h-[400px]">
                <img src={brands[activeBrand].image} alt={brands[activeBrand].name} className="h-full w-full object-cover transition-all duration-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent lg:bg-gradient-to-t lg:from-black/20 lg:to-transparent" />
              </div>
              <div className="flex flex-col justify-center p-8 lg:p-12">
                <div className="flex items-center gap-3">
                  <div
                    className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black text-white"
                    style={{ backgroundColor: brands[activeBrand].color }}
                  >
                    {brands[activeBrand].name[0]}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                    <Sparkles className="h-3 w-3" />
                    Just Launched: {brands[activeBrand].latestRelease}
                  </span>
                </div>
                <h3 className="mt-4 text-2xl font-bold text-foreground lg:text-3xl">
                  {brands[activeBrand].name}
                </h3>
                <p className="mt-1 text-sm font-medium text-primary italic">
                  {brands[activeBrand].tagline}
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  {brands[activeBrand].desc}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Camera className="h-4 w-4 text-primary" /> {brands[activeBrand].products} products</span>
                  <span className="flex items-center gap-1.5"><Shield className="h-4 w-4 text-primary" /> Official warranty</span>
                  <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-primary" /> Same-day delivery</span>
                </div>
                <a href={brands[activeBrand].name === "Canon" ? "/cameras/brands/canon" : "#"} className="mt-8 inline-flex w-fit items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90 hover:scale-105">
                  Shop {brands[activeBrand].name} Cameras <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== BUYING GUIDE ===== */}
        <section id="buying-guide" className="border-y border-border bg-card">
          <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
            <div className="mb-12 text-center">
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Buying Guide</p>
              <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Which Camera is Right for You?</h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
                Not sure where to start? Find the perfect camera based on your experience level and creative goals.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {personas.map((p) => (
                <div key={p.title} className="group rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gradient text-white">
                    <p.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{p.title}</h3>
                  <p className="mt-1 text-sm text-primary font-medium">{p.budget}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{p.recommendation}</p>
                  <ul className="mt-5 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-foreground/70">
                        <Zap className="h-3.5 w-3.5 flex-shrink-0 text-primary" /> {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 rounded-lg border border-border bg-secondary/50 p-3">
                    <p className="text-xs text-muted-foreground">Our top pick</p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">{p.topPick}</p>
                  </div>
                  <a href="#" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary transition-all group-hover:gap-2">
                    Shop {p.title} Cameras <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== BESTSELLERS ===== */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Customer Favorites</p>
              <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Bestsellers</h2>
            </div>
            <a href="#" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex">
              View All <ChevronRight className="h-4 w-4" />
            </a>
          </div>
          <ScrollRow label="bestsellers">
            {bestSellers.map((p) => (
              <div key={p.name} className="w-[260px] flex-shrink-0">
                <ProductCard {...p} />
              </div>
            ))}
          </ScrollRow>
        </section>

        {/* ===== DEALS & BUNDLES (with countdown) ===== */}
        <section className="bg-secondary/30">
          <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Save More</p>
                <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Deals & Bundles</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Timer className="h-4 w-4 text-red-500" />
                  <span>Ends in:</span>
                </div>
                <CountdownTimer />
              </div>
            </div>

            {/* Hero deal banner */}
            <div className="relative mb-8 overflow-hidden rounded-2xl">
              <img src="/images/clp/deals-banner.jpg" alt="Camera bundle deals" className="h-64 w-full object-cover opacity-50 lg:h-72" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
              <div className="absolute inset-0 flex items-center p-8 lg:p-12">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-500/20 px-4 py-1.5 text-sm font-medium text-red-400">
                    <Gift className="h-4 w-4" /> Limited Time
                  </span>
                  <h3 className="mt-4 text-2xl font-bold text-white lg:text-3xl">Camera + Lens Bundles</h3>
                  <p className="mt-2 max-w-md text-white/60">Save up to &#x20C1; 3,500 when you buy a complete kit.</p>
                  <a href="#" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90">
                    Shop All Bundles <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Bundle cards */}
            <div className="grid gap-5 md:grid-cols-3">
              {dealBundles.map((d) => (
                <div key={d.title} className="group overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:-translate-y-0.5">
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 dark:bg-red-950/30 dark:text-red-400">
                    <Package className="h-3 w-3" /> Save &#x20C1; {d.savings.toLocaleString()}
                  </div>
                  <h4 className="text-lg font-bold text-foreground">{d.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{d.desc}</p>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-2xl font-bold text-foreground">&#x20C1; {d.price.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground line-through">&#x20C1; {d.originalPrice.toLocaleString()}</span>
                  </div>
                  <a href="#" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient py-3 text-sm font-semibold text-white transition-all hover:opacity-90">
                    View Bundle <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== COMPARISON TABLE ===== */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="mb-10 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Side by Side</p>
            <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Quick Compare</h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
              Our top 3 bestselling cameras compared at a glance.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">Specs</th>
                  {comparisonCameras.map((c) => (
                    <th key={c.name} className="px-6 py-4 text-center">
                      <p className="text-sm font-bold text-foreground">{c.name}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Sensor", key: "sensor" as const },
                  { label: "Video", key: "video" as const },
                  { label: "Autofocus", key: "af" as const },
                  { label: "Weight", key: "weight" as const },
                ].map((row, i) => (
                  <tr key={row.key} className={i % 2 === 0 ? "bg-card" : "bg-secondary/20"}>
                    <td className="px-6 py-3.5 text-sm font-medium text-muted-foreground">{row.label}</td>
                    {comparisonCameras.map((c) => (
                      <td key={c.name} className="px-6 py-3.5 text-center text-sm font-medium text-foreground">
                        {c[row.key]}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-border bg-card">
                  <td className="px-6 py-4 text-sm font-semibold text-muted-foreground">Price</td>
                  {comparisonCameras.map((c) => (
                    <td key={c.name} className="px-6 py-4 text-center">
                      <p className="text-lg font-bold text-foreground">&#x20C1; {c.price.toLocaleString()}</p>
                      <a href="#" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        View Details <ArrowRight className="h-3 w-3" />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 text-center">
            <a href="#" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-all hover:opacity-90">
              Compare More Cameras <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* ===== EDITORIAL / BLOG ===== */}
        <section className="bg-secondary/30">
          <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Learn</p>
                <h2 className="text-3xl font-bold text-foreground lg:text-4xl">Camera Guides & Articles</h2>
              </div>
              <a href="#" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex">
                All Articles <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {articles.map((a) => (
                <a key={a.title} href="#" className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:shadow-lg hover:-translate-y-1">
                  <div className="relative h-48 overflow-hidden">
                    <img src={a.image} alt={a.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur-sm">
                      {a.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">{a.title}</h3>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {a.readTime}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===== WHY BUY FROM US ===== */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 lg:py-20">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Shield, title: "Official Warranty", desc: "All cameras come with full manufacturer warranty" },
              { icon: Truck, title: "Same-Day Delivery", desc: "Order before 2 PM for same-day delivery in Riyadh" },
              { icon: Users, title: "Expert Advice", desc: "Our camera specialists are here to help you choose" },
              { icon: Star, title: "Trusted Since 1983", desc: "40+ years as the Kingdom's leading electronics retailer" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{item.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== NEWSLETTER ===== */}
        <div className="mx-auto max-w-[1440px] px-4 pb-8 lg:px-6">
          <Newsletter />
        </div>
      </main>

      <Footer />
    </div>
  )
}
