"use client"

import { useState, useEffect, useRef } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { ProductCard } from "@/components/product-card"
import {
  ChevronRight,
  ArrowRight,
  Star,
  Shield,
  Truck,
  Award,
  Check,
  Eye,
  Layers,
  Cpu,
  Clapperboard,
  Crosshair,
  Palette,
  Heart,
  ShoppingCart,
  Camera,
  Sparkles,
  Video,
  Users,
  Repeat,
  CreditCard,
  Play,
  X,
  ArrowUpRight,
  Tag,
  Flame,
  Zap,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const CANON_RED = "#c4161c"

const subNavItems = [
  { label: "Categories", href: "#categories" },
  { label: "Top Sellers", href: "#top-sellers" },
  { label: "Deals", href: "#deals" },
  { label: "New Releases", href: "#new-releases" },
  { label: "Finder", href: "#finder" },
  { label: "Compare", href: "#compare" },
  { label: "Gallery", href: "#gallery" },
  { label: "Lenses", href: "#lenses" },
]

const canonNumbers = [
  { value: "85+", label: "Years of Innovation" },
  { value: "#1", label: "Camera Brand Globally" },
  { value: "60+", label: "RF Mount Lenses" },
  { value: "1053", label: "AF Points (R5 II)" },
]

/* ===== VISUAL CATEGORIES -- B&H style ===== */
const categoryGroups = [
  {
    title: "Photography",
    items: [
      { name: "EOS R Mirrorless", count: 12, image: "/images/brands/cat-eos-r.jpg", href: "/cameras/mirrorless" },
      { name: "PowerShot Compact", count: 6, image: "/images/brands/canon-powershot.jpg", href: "#" },
    ],
  },
  {
    title: "Lenses",
    items: [
      { name: "RF Mount Lenses", count: 38, image: "/images/brands/cat-rf-lenses.jpg", href: "#" },
      { name: "Cinema Lenses", count: 14, image: "/images/brands/canon-lenses.jpg", href: "#" },
    ],
  },
  {
    title: "Video",
    items: [
      { name: "Cinema EOS", count: 8, image: "/images/brands/cat-cinema.jpg", href: "#" },
      { name: "PowerShot Vlogging", count: 3, image: "/images/brands/canon-v10.jpg", href: "#" },
    ],
  },
  {
    title: "Accessories",
    items: [
      { name: "Flashes & Lighting", count: 22, image: "/images/brands/cat-accessories.jpg", href: "#" },
      { name: "Batteries & Power", count: 18, image: "/images/brands/canon-ecosystem.jpg", href: "#" },
    ],
  },
]

/* ===== TOP SELLERS -- from real sales data ===== */
const topSellers = [
  { name: "Canon EOS R6 Mark II + Godox LA200D LED", price: 4673, originalPrice: 5299, rating: 4.8, reviews: 115, image: "/images/brands/canon-r6mk2.jpg", badge: "#1 Best Seller" },
  { name: "Canon RF 24-70mm F2.8L IS USM", price: 6669, originalPrice: 7299, rating: 4.9, reviews: 58, image: "/images/brands/canon-rf2470.jpg", badge: "Top Lens" },
  { name: "Canon EOS RP + RF 24-105mm F4-7.1 IS STM Kit", price: 4159, originalPrice: 4799, rating: 4.6, reviews: 72, image: "/images/brands/canon-eosrp.jpg", badge: "Best Value" },
  { name: "Canon EOS R8 Body Only", price: 4177, originalPrice: 4699, rating: 4.7, reviews: 49, image: "/images/plp/mirrorless/canon-r8.jpg" },
  { name: "Canon EOS R6 Mark III Body Only", price: 10999, rating: 4.9, reviews: 3, image: "/images/plp/mirrorless/canon-r6iii.jpg", badge: "New" },
  { name: "Canon EOS R50 Body", price: 2999, originalPrice: 3499, rating: 4.5, reviews: 287, image: "/images/plp/mirrorless/canon-r50.jpg" },
]

/* ===== DEALS -- actual products with savings ===== */
const deals = [
  { name: "Canon EOS R6 Mark II Body", price: 7499, originalPrice: 9999, savings: 2500, rating: 4.8, reviews: 248, image: "/images/brands/canon-r6mk2.jpg" },
  { name: "Canon EOS R5 Mark II Body", price: 16499, originalPrice: 17999, savings: 1500, rating: 4.9, reviews: 89, image: "/images/plp/mirrorless/canon-r5ii.jpg" },
  { name: "Canon EOS R8 Body", price: 4177, originalPrice: 4699, savings: 522, rating: 4.7, reviews: 79, image: "/images/plp/mirrorless/canon-r8.jpg" },
  { name: "Canon EOS R50 + RF-S 18-45mm Kit", price: 2999, originalPrice: 3499, savings: 500, rating: 4.5, reviews: 287, image: "/images/plp/mirrorless/canon-r50.jpg" },
  { name: "Canon RF 24-70mm f/2.8 L IS USM", price: 8499, originalPrice: 9499, savings: 1000, rating: 4.9, reviews: 247, image: "/images/brands/canon-rf2470.jpg" },
  { name: "Canon RF 70-200mm f/2.8 L IS USM", price: 9999, originalPrice: 10999, savings: 1000, rating: 4.9, reviews: 295, image: "/images/brands/canon-lenses.jpg" },
  { name: "Canon EOS RP + RF 24-105mm Kit", price: 4159, originalPrice: 4799, savings: 640, rating: 4.6, reviews: 72, image: "/images/brands/canon-eosrp.jpg" },
  { name: "Godox AD400Pro Outdoor Flash", price: 1765, originalPrice: 1999, savings: 234, rating: 4.7, reviews: 143, image: "/images/brands/godox-ad400pro.jpg" },
]

/* ===== NEW RELEASES ===== */
const newReleases = [
  { name: "Canon EOS R6 Mark III", price: 10999, rating: 4.9, reviews: 3, image: "/images/plp/mirrorless/canon-r6iii.jpg", date: "Jan 2026", desc: "6K oversampled 4K, 40fps burst, AI-powered AF" },
  { name: "Canon EOS R5 Mark II", price: 16499, originalPrice: 17999, rating: 4.9, reviews: 89, image: "/images/plp/mirrorless/canon-r5ii.jpg", date: "Sep 2025", desc: "45MP stacked CMOS, 8K 60fps RAW, Eye Control AF" },
  { name: "Canon RF 35mm f/1.4 L VCM", price: 5999, rating: 4.8, reviews: 6, image: "/images/brands/canon-rf50.jpg", date: "Dec 2025", desc: "Fast and silent VCM motor, L-series build quality" },
  { name: "Canon PowerShot V10", price: 1499, rating: 4.3, reviews: 45, image: "/images/brands/canon-v10.jpg", date: "Nov 2025", desc: "Ultra-compact 4K vlogger with built-in stand and mic" },
]

/* Promotions */
const promotions = [
  { title: "Canon Summer Cashback", desc: "Get up to &#x20C1; 1,500 cashback on EOS R bodies", code: "CANONBACK", validTill: "Mar 31, 2026" },
  { title: "Student Discount", desc: "Extra 10% off all Canon cameras with valid ID", code: "CANONSTUDENT", validTill: "Ongoing" },
  { title: "Bundle & Save", desc: "Free RF 50mm f/1.8 with any EOS R5 II purchase", code: "R5BUNDLE", validTill: "Limited Stock" },
]

/* Flagship */
const flagship = {
  name: "Canon EOS R5 Mark II",
  tagline: "The Benchmark. Redefined.",
  desc: "45MP full-frame sensor. 8K 60fps RAW. AI-powered subject tracking with deep learning. Pre-capture up to 15 frames. 12fps mechanical, 30fps electronic.",
  price: 16499,
  originalPrice: 17999,
  image: "/images/plp/mirrorless/canon-r5ii.jpg",
  highlights: [
    { icon: Eye, label: "1053 AF Points" },
    { icon: Clapperboard, label: "8K 60fps RAW" },
    { icon: Crosshair, label: "AI Subject Tracking" },
    { icon: Layers, label: "8.5-stop IBIS" },
    { icon: Cpu, label: "DIGIC X + AI" },
    { icon: Palette, label: "Canon Color Science" },
  ],
}

/* Lenses */
const lenses = [
  { name: "RF 24-70mm f/2.8 L IS", type: "Zoom", price: 9499, image: "/images/brands/canon-rf2470.jpg", badge: "Best Seller" },
  { name: "RF 50mm f/1.2 L USM", type: "Prime", price: 8999, image: "/images/brands/canon-rf50.jpg" },
  { name: "RF 70-200mm f/2.8 L IS", type: "Zoom", price: 10999, image: "/images/brands/canon-lenses.jpg" },
  { name: "RF 50mm f/1.8 STM", type: "Prime", price: 899, image: "/images/brands/canon-rf50.jpg", badge: "Best Value" },
  { name: "RF 15-35mm f/2.8 L IS", type: "Zoom", price: 9999, image: "/images/brands/canon-rf2470.jpg" },
  { name: "RF 100-500mm f/4.5-7.1 L IS", type: "Zoom", price: 11499, image: "/images/brands/canon-lenses.jpg" },
]

/* Gallery */
const gallery = [
  { image: "/images/brands/canon-gallery-1.jpg", title: "Golden Hour Portrait", camera: "EOS R5 II", lens: "RF 85mm f/1.2", photographer: "Sarah A." },
  { image: "/images/brands/canon-gallery-2.jpg", title: "Desert at Dusk", camera: "EOS R6 III", lens: "RF 15-35mm f/2.8", photographer: "Khalid M." },
  { image: "/images/brands/canon-gallery-3.jpg", title: "Arabian Stallion", camera: "EOS R5 II", lens: "RF 70-200mm f/2.8", photographer: "Ahmed R." },
  { image: "/images/brands/canon-gallery-4.jpg", title: "City of Light", camera: "EOS R8", lens: "RF 24-70mm f/2.8", photographer: "Noura F." },
  { image: "/images/brands/canon-gallery-5.jpg", title: "Morning Dew", camera: "EOS R50", lens: "RF 100mm Macro", photographer: "Fatima K." },
  { image: "/images/brands/canon-gallery-6.jpg", title: "Night Market", camera: "EOS R6 III", lens: "RF 50mm f/1.2", photographer: "Omar B." },
  { image: "/images/brands/canon-gallery-7.jpg", title: "The Celebration", camera: "EOS R5 II", lens: "RF 28-70mm f/2", photographer: "Reem D." },
  { image: "/images/brands/canon-gallery-8.jpg", title: "The Striker", camera: "EOS R5 II", lens: "RF 400mm f/2.8", photographer: "Yusuf T." },
]

/* Comparison */
const compRows = [
  { spec: "Sensor", r5: "Full-frame 45MP", r6: "Full-frame 24.2MP", r8: "Full-frame 24.2MP", r50: "APS-C 24.2MP" },
  { spec: "Video", r5: "8K 60fps", r6: "6K 60fps", r8: "4K 60fps", r50: "4K 30fps" },
  { spec: "AF Points", r5: "1053", r6: "1053", r8: "651", r50: "651" },
  { spec: "IBIS", r5: "8.5 stops", r6: "8 stops", r8: "No", r50: "No" },
  { spec: "Weight", r5: "738g", r6: "670g", r8: "461g", r50: "375g" },
  { spec: "Burst", r5: "30fps", r6: "40fps", r8: "40fps", r50: "15fps" },
  { spec: "Price", r5: "&#x20C1; 16,499", r6: "&#x20C1; 10,999", r8: "&#x20C1; 5,999", r50: "&#x20C1; 2,999" },
]

/* Camera Finder */
const finderSteps = [
  {
    question: "What do you primarily shoot?",
    options: [
      { label: "Portraits & People", icon: Users },
      { label: "Landscape & Travel", icon: Eye },
      { label: "Video & Content", icon: Video },
      { label: "Sports & Action", icon: Crosshair },
    ],
  },
  {
    question: "What's your experience level?",
    options: [
      { label: "Beginner", icon: Sparkles },
      { label: "Enthusiast", icon: Camera },
      { label: "Professional", icon: Award },
    ],
  },
  {
    question: "What's your budget?",
    options: [
      { label: "Under &#x20C1; 4,000", icon: CreditCard },
      { label: "&#x20C1; 4,000 - 8,000", icon: CreditCard },
      { label: "&#x20C1; 8,000 - 15,000", icon: CreditCard },
      { label: "&#x20C1; 15,000+", icon: CreditCard },
    ],
  },
]

const finderResults: Record<string, { camera: string; reason: string; price: number; image: string }[]> = {
  default: [
    { camera: "Canon EOS R50", reason: "Best all-round starter with 4K video and Canon's AI AF.", price: 2999, image: "/images/plp/mirrorless/canon-r50.jpg" },
    { camera: "Canon EOS R8", reason: "Full-frame quality at an entry-level price point.", price: 5999, image: "/images/plp/mirrorless/canon-r8.jpg" },
  ],
  "Portraits & People-Beginner-Under &#x20C1; 4,000": [
    { camera: "Canon EOS R50", reason: "Lightweight with eye-detect AF and beautiful Canon skin tones.", price: 2999, image: "/images/plp/mirrorless/canon-r50.jpg" },
  ],
  "Portraits & People-Enthusiast-&#x20C1; 4,000 - 8,000": [
    { camera: "Canon EOS R8", reason: "Full-frame sensor for stunning bokeh and low-light portraits.", price: 5999, image: "/images/plp/mirrorless/canon-r8.jpg" },
  ],
  "Portraits & People-Professional-&#x20C1; 15,000+": [
    { camera: "Canon EOS R5 Mark II", reason: "45MP for ultimate detail. Best eye AF in the industry.", price: 16499, image: "/images/plp/mirrorless/canon-r5ii.jpg" },
  ],
  "Video & Content-Beginner-Under &#x20C1; 4,000": [
    { camera: "Canon PowerShot V10", reason: "Pocket-sized 4K vlogging camera with built-in stand.", price: 1499, image: "/images/brands/canon-v10.jpg" },
    { camera: "Canon EOS R50", reason: "Great for YouTube with 4K, flip screen, and compact size.", price: 2999, image: "/images/plp/mirrorless/canon-r50.jpg" },
  ],
  "Video & Content-Enthusiast-&#x20C1; 8,000 - 15,000": [
    { camera: "Canon EOS R6 Mark III", reason: "6K oversampled 4K, incredible stabilization, and Log recording.", price: 10999, image: "/images/plp/mirrorless/canon-r6iii.jpg" },
  ],
  "Sports & Action-Professional-&#x20C1; 15,000+": [
    { camera: "Canon EOS R5 Mark II", reason: "30fps burst, AI tracking, and pre-capture ensure you never miss the moment.", price: 16499, image: "/images/plp/mirrorless/canon-r5ii.jpg" },
  ],
  "Landscape & Travel-Enthusiast-&#x20C1; 4,000 - 8,000": [
    { camera: "Canon EOS R8", reason: "Lightest full-frame Canon. Stunning dynamic range for landscapes.", price: 5999, image: "/images/plp/mirrorless/canon-r8.jpg" },
  ],
}

/* Videos */
const videos = [
  { id: "v1", title: "Canon EOS R5 Mark II -- Official Introduction", channel: "Canon", duration: "4:32", views: "2.1M", thumb: "/images/brands/canon-hero.jpg" },
  { id: "v2", title: "Canon Creator Series: Photography in Saudi Arabia", channel: "Canon ME", duration: "12:18", views: "450K", thumb: "/images/brands/canon-lifestyle.jpg" },
  { id: "v3", title: "The Canon RF Lens System Explained", channel: "Canon", duration: "6:45", views: "890K", thumb: "/images/brands/canon-lenses.jpg" },
]

/* ------------------------------------------------------------------ */
/*  CAMERA FINDER COMPONENT                                            */
/* ------------------------------------------------------------------ */

function CameraFinder() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)

  const handleSelect = (option: string) => {
    const newAnswers = [...answers, option]
    setAnswers(newAnswers)
    if (step < finderSteps.length - 1) {
      setStep(step + 1)
    } else {
      setShowResults(true)
    }
  }

  const reset = () => { setStep(0); setAnswers([]); setShowResults(false) }

  const getResults = () => {
    const key = answers.join("-")
    return finderResults[key] || finderResults.default
  }

  if (showResults) {
    const results = getResults()
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {answers.map((a, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <span className="rounded-full bg-[#c4161c]/10 px-2 py-0.5 text-[#c4161c] font-medium">{a}</span>
            </span>
          ))}
        </div>
        <h3 className="text-lg font-bold text-foreground">We recommend:</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {results.map((r) => (
            <div key={r.camera} className="flex gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md">
              <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/30 p-1">
                <img src={r.image} alt={r.camera} className="h-full w-full object-contain" crossOrigin="anonymous" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground">{r.camera}</p>
                <p className="mt-1 text-xs text-muted-foreground">{r.reason}</p>
                <p className="mt-2 text-sm font-bold text-foreground">&#x20C1; {r.price.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
        <button onClick={reset} className="mt-4 text-sm font-semibold text-[#c4161c] hover:underline">Start over</button>
      </div>
    )
  }

  const current = finderSteps[step]
  return (
    <div>
      <div className="mb-6 flex gap-2">
        {finderSteps.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-[#c4161c]" : "bg-border"}`} />
        ))}
      </div>
      <p className="mb-1 text-xs text-muted-foreground">Step {step + 1} of {finderSteps.length}</p>
      <h3 className="text-lg font-bold text-foreground">{current.question}</h3>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {current.options.map((opt) => (
          <button key={opt.label} onClick={() => handleSelect(opt.label)} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-[#c4161c]/40 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#c4161c]/10">
              <opt.icon className="h-5 w-5 text-[#c4161c]" />
            </div>
            <span className="text-sm font-semibold text-foreground">{opt.label}</span>
          </button>
        ))}
      </div>
      {step > 0 && (
        <button onClick={() => { setStep(step - 1); setAnswers(answers.slice(0, -1)) }} className="mt-3 text-xs font-medium text-muted-foreground hover:text-foreground">Back</button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function CanonBrandPage() {
  const [showStickyNav, setShowStickyNav] = useState(false)
  const [galleryModal, setGalleryModal] = useState<number | null>(null)
  const [showAllDeals, setShowAllDeals] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  const visibleDeals = showAllDeals ? deals : deals.slice(0, 4)

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        setShowStickyNav(heroRef.current.getBoundingClientRect().bottom < 0)
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* ===== STICKY BRAND SUB-NAV ===== */}
      <div className={`fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/95 backdrop-blur-md transition-all duration-300 ${showStickyNav ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"}`}>
        <div className="mx-auto flex max-w-[1440px] items-center gap-1 px-4 py-2 lg:px-6">
          <span className="mr-3 text-sm font-bold text-[#c4161c]">Canon</span>
          <div className="flex items-center gap-1 overflow-x-auto">
            {subNavItems.map((item) => (
              <a key={item.label} href={item.href} className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                {item.label}
              </a>
            ))}
          </div>
          <a href="#top-sellers" className="ml-auto hidden rounded-lg bg-[#c4161c] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#a01218] sm:inline-flex">
            Shop Now
          </a>
        </div>
      </div>

      {/* ===== HERO ===== */}
      <section ref={heroRef} className="relative overflow-hidden border-b-4 border-[#c4161c]">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-10 lg:px-12 lg:py-14">
            <nav className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
              <a href="/" className="hover:text-foreground transition-colors">Home</a>
              <ChevronRight className="h-3 w-3" />
              <a href="/cameras" className="hover:text-foreground transition-colors">Cameras</a>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium">Canon</span>
            </nav>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#c4161c]/20 bg-[#c4161c]/5 px-3 py-1 text-xs font-semibold text-[#c4161c]">
              <Shield className="h-3 w-3" /> Authorized Canon Dealer
            </div>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl leading-[1.05]">Canon</h1>
            <p className="mt-1 text-lg font-medium text-[#c4161c]">Delighting You Always</p>
            <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
              From the revolutionary EOS R mirrorless system to Cinema EOS and legendary RF optics. Full official warranty and same-day delivery across Saudi Arabia.
            </p>
            <div className="mt-5 flex flex-wrap gap-5">
              {canonNumbers.map((n) => (
                <div key={n.label}>
                  <p className="text-xl font-bold text-foreground">{n.value}</p>
                  <p className="text-[10px] text-muted-foreground">{n.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#top-sellers" className="inline-flex items-center gap-2 rounded-xl bg-[#c4161c] px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-[#a01218]">
                Shop Canon <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#finder" className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary">
                Help Me Choose
              </a>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <img src="/images/brands/canon-lifestyle.jpg" alt="Photographer using Canon camera" className="h-full w-full object-cover" crossOrigin="anonymous" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/20 to-transparent" />
          </div>
        </div>
      </section>

      {/* ===== TRUST BADGES + PROMOS ===== */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-3 lg:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              {[
                { icon: Check, text: "100% Genuine" },
                { icon: Shield, text: "3-Year Warranty" },
                { icon: Truck, text: "Free Shipping 500+" },
                { icon: Repeat, text: "14-Day Returns" },
              ].map((b) => (
                <span key={b.text} className="flex items-center gap-1.5">
                  <b.icon className="h-3.5 w-3.5 text-[#c4161c]" /> {b.text}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {promotions.slice(0, 1).map((p) => (
                <span key={p.title} className="flex items-center gap-2 rounded-full bg-[#c4161c]/5 px-3 py-1 text-xs">
                  <Sparkles className="h-3 w-3 text-[#c4161c]" />
                  <span className="text-muted-foreground">{p.desc}</span>
                  <code className="font-mono font-bold text-[#c4161c]">{p.code}</code>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== SHOP BY CATEGORY -- B&H style visual grid ===== */}
      <section id="categories" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Shop by Category</h2>
          <p className="mt-1 text-sm text-muted-foreground">Browse the complete Canon product range.</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {categoryGroups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#c4161c]">{group.title}</h3>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <a key={item.name} href={item.href} className="group flex gap-3 rounded-xl border border-border bg-card p-3 transition-all hover:shadow-md hover:border-[#c4161c]/30">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/30">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" crossOrigin="anonymous" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <p className="text-sm font-semibold text-foreground group-hover:text-[#c4161c] transition-colors">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.count} products</p>
                    </div>
                    <ArrowRight className="ml-auto mt-auto mb-auto h-4 w-4 flex-shrink-0 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== TOP SELLERS -- real data from screenshots ===== */}
      <section id="top-sellers" className="border-y border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                <Flame className="h-3 w-3" /> Based on actual sales data
              </div>
              <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Canon Top Sellers</h2>
              <p className="mt-1 text-sm text-muted-foreground">Our most purchased Canon products by revenue.</p>
            </div>
          </div>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {topSellers.map((p) => (
              <ProductCard
                key={p.name}
                name={p.name}
                price={p.price}
                originalPrice={p.originalPrice}
                rating={p.rating}
                reviews={p.reviews}
                image={p.image}
                badge={p.badge}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== DEALS -- product list with savings ===== */}
      <section id="deals" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
              <Tag className="h-3 w-3" /> Limited time offers
            </div>
            <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Canon Deals & Promotions</h2>
          </div>
          {deals.length > 4 && (
            <button onClick={() => setShowAllDeals(!showAllDeals)} className="text-sm font-semibold text-[#c4161c] hover:underline">
              {showAllDeals ? "Show less" : `View all ${deals.length} deals`}
            </button>
          )}
        </div>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {visibleDeals.map((d) => (
            <a key={d.name} href="#" className="group flex gap-3 rounded-xl border border-border bg-card p-3 transition-all hover:shadow-md hover:border-[#c4161c]/30">
              <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/30 p-1">
                <img src={d.image} alt={d.name} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" crossOrigin="anonymous" />
              </div>
              <div className="flex flex-1 flex-col justify-center min-w-0">
                <h4 className="text-sm font-bold text-foreground line-clamp-2 group-hover:text-[#c4161c] transition-colors">{d.name}</h4>
                <div className="mt-1 flex items-center gap-1">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < Math.floor(d.rating) ? "text-amber-400 fill-amber-400" : "text-border"}`} />
                    ))}
                  </div>
                  <span className="text-[10px] text-muted-foreground">({d.reviews})</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-base font-bold text-foreground">&#x20C1; {d.price.toLocaleString()}</span>
                  <span className="text-xs text-muted-foreground line-through">&#x20C1; {d.originalPrice.toLocaleString()}</span>
                </div>
                <span className="mt-1 inline-flex w-fit items-center gap-1 rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                  Save &#x20C1; {d.savings.toLocaleString()}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ===== NEW RELEASES ===== */}
      <section id="new-releases" className="border-y border-border bg-secondary/20">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <div className="mb-8">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
              <Zap className="h-3 w-3" /> Just arrived
            </div>
            <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Canon New Releases</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newReleases.map((nr) => (
              <a key={nr.name} href="#" className="group overflow-hidden rounded-xl border border-border bg-card transition-all hover:shadow-lg hover:-translate-y-0.5">
                <div className="relative aspect-square overflow-hidden bg-secondary/30 p-2">
                  <img src={nr.image} alt={nr.name} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" crossOrigin="anonymous" />
                  <span className="absolute top-2 left-2 rounded-full bg-blue-500 px-2.5 py-0.5 text-[10px] font-bold text-white">New</span>
                  <span className="absolute top-2 right-2 rounded bg-black/60 px-2 py-0.5 text-[10px] text-white">{nr.date}</span>
                </div>
                <div className="p-4">
                  <h4 className="text-sm font-bold text-foreground group-hover:text-[#c4161c] transition-colors">{nr.name}</h4>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{nr.desc}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < Math.floor(nr.rating) ? "text-amber-400 fill-amber-400" : "text-border"}`} />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground">({nr.reviews})</span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-foreground">&#x20C1; {nr.price.toLocaleString()}</span>
                    {nr.originalPrice && <span className="text-xs text-muted-foreground line-through">&#x20C1; {nr.originalPrice.toLocaleString()}</span>}
                  </div>
                  <button className="mt-3 w-full rounded-lg bg-[#c4161c] py-2 text-xs font-semibold text-white hover:bg-[#a01218] transition-colors">
                    Add to Cart
                  </button>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FLAGSHIP SPOTLIGHT ===== */}
      <section className="bg-gradient-to-b from-secondary/40 to-background">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Flagship</p>
          <h2 className="text-2xl font-bold text-foreground lg:text-3xl">{flagship.name}</h2>
          <p className="mt-1 text-base text-muted-foreground italic">{flagship.tagline}</p>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="relative mx-auto max-w-xs overflow-hidden rounded-2xl border border-border bg-card p-4">
                <img src={flagship.image} alt={flagship.name} className="w-full object-contain" crossOrigin="anonymous" />
                <div className="absolute top-3 left-3 rounded-full bg-[#c4161c] px-2.5 py-0.5 text-[10px] font-bold text-white">Flagship</div>
              </div>
              <div className="mt-4 text-center">
                <div className="flex items-center justify-center gap-3">
                  <span className="text-2xl font-bold text-foreground">&#x20C1; {flagship.price.toLocaleString()}</span>
                  {flagship.originalPrice && <span className="text-sm text-muted-foreground line-through">&#x20C1; {flagship.originalPrice.toLocaleString()}</span>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">or &#x20C1; {Math.round(flagship.price / 12).toLocaleString()}/mo with Tamara</p>
                <div className="mt-3 flex justify-center gap-2">
                  <button className="inline-flex items-center gap-2 rounded-xl bg-[#c4161c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a01218]">
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-foreground hover:bg-secondary">
                    <Heart className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="lg:col-span-3">
              <p className="mb-5 max-w-lg text-sm text-muted-foreground leading-relaxed">{flagship.desc}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {flagship.highlights.map((h) => (
                  <div key={h.label} className="rounded-xl border border-border bg-card p-3 transition-all hover:border-[#c4161c]/30">
                    <h.icon className="mb-2 h-5 w-5 text-[#c4161c]" />
                    <p className="text-xs font-bold text-foreground">{h.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RF LENSES ===== */}
      <section id="lenses" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
        <div className="flex items-end justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Canon RF Mount</p>
            <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Lens Collection</h2>
          </div>
          <a href="#" className="hidden text-sm font-semibold text-[#c4161c] hover:underline sm:flex sm:items-center sm:gap-1">
            View all lenses <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="mt-8 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {lenses.map((l) => (
            <a key={l.name} href="#" className="group overflow-hidden rounded-xl border border-border bg-card p-3 transition-all hover:shadow-md hover:border-[#c4161c]/30">
              <div className="aspect-square overflow-hidden rounded-lg bg-secondary/30 p-2">
                <img src={l.image} alt={l.name} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" crossOrigin="anonymous" />
              </div>
              <div className="mt-3">
                {l.badge && <span className="mb-1 inline-block rounded bg-[#c4161c]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#c4161c]">{l.badge}</span>}
                <h4 className="text-xs font-bold text-foreground line-clamp-1">{l.name}</h4>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{l.type}</span>
                <p className="mt-1.5 text-sm font-bold text-foreground">&#x20C1; {l.price.toLocaleString()}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ===== CAMERA FINDER ===== */}
      <section id="finder" className="border-y border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Interactive Tool</p>
              <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Canon Camera Finder</h2>
              <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
                Answer 3 quick questions and we will recommend the perfect Canon camera for your needs and budget.
              </p>
              <div className="mt-8 rounded-2xl border border-border bg-background p-6">
                <CameraFinder />
              </div>
            </div>
            <div className="hidden lg:flex lg:items-center lg:justify-center">
              <div className="overflow-hidden rounded-2xl">
                <img src="/images/brands/canon-hero.jpg" alt="Canon cameras" className="w-full object-cover" crossOrigin="anonymous" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== COMPARE ===== */}
      <section id="compare" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Side by Side</p>
          <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Compare EOS R Cameras</h2>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="bg-card">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Spec</th>
                <th className="px-4 py-3 text-center">
                  <span className="text-xs font-bold text-foreground">R5 II</span>
                  <span className="ml-1.5 rounded bg-[#c4161c] px-1.5 py-0.5 text-[9px] font-bold text-white">Flagship</span>
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-foreground">R6 III</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-foreground">R8</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-foreground">R50</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {compRows.map((row, i) => (
                <tr key={row.spec} className={i % 2 === 0 ? "bg-background" : "bg-card/50"}>
                  <td className="px-4 py-2.5 text-xs font-medium text-foreground">{row.spec}</td>
                  <td className="px-4 py-2.5 text-center text-xs text-muted-foreground">{row.r5}</td>
                  <td className="px-4 py-2.5 text-center text-xs text-muted-foreground">{row.r6}</td>
                  <td className="px-4 py-2.5 text-center text-xs text-muted-foreground">{row.r8}</td>
                  <td className="px-4 py-2.5 text-center text-xs text-muted-foreground">{row.r50}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== SHOT ON CANON GALLERY ===== */}
      <section id="gallery" className="bg-secondary/30">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <div className="mb-8 text-center">
            <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Community</p>
            <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Shot on Canon</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">See what our customers are creating with their Canon cameras.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((g, i) => (
              <button key={i} onClick={() => setGalleryModal(i)} className="group relative overflow-hidden rounded-xl aspect-[4/3]">
                <img src={g.image} alt={g.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" crossOrigin="anonymous" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-left opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="text-xs font-bold text-white">{g.title}</p>
                  <p className="text-[10px] text-white/70">{g.camera} + {g.lens}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Modal */}
      {galleryModal !== null && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setGalleryModal(null)}>
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <img src={gallery[galleryModal].image} alt={gallery[galleryModal].title} className="max-h-[80vh] w-full object-contain" crossOrigin="anonymous" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6">
              <p className="text-lg font-bold text-white">{gallery[galleryModal].title}</p>
              <p className="text-sm text-white/70">{gallery[galleryModal].camera} + {gallery[galleryModal].lens} -- by {gallery[galleryModal].photographer}</p>
            </div>
            <button onClick={() => setGalleryModal(null)} className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===== OFFICIAL VIDEOS ===== */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">From Canon</p>
          <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Official Videos</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {videos.map((v) => (
              <a key={v.id} href="#" className="group overflow-hidden rounded-xl border border-border bg-background transition-all hover:shadow-lg">
                <div className="relative aspect-video overflow-hidden">
                  <img src={v.thumb} alt={v.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" crossOrigin="anonymous" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110">
                      <Play className="h-5 w-5 text-[#c4161c] ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">{v.duration}</span>
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-bold text-foreground group-hover:text-[#c4161c] transition-colors line-clamp-2">{v.title}</h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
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

      {/* ===== TRADE-IN + FINANCING ===== */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#c4161c]/10">
              <Repeat className="h-6 w-6 text-[#c4161c]" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-foreground">Trade In & Upgrade</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Your old camera towards a new Canon. Get instant credit.</p>
            </div>
            <a href="#" className="flex-shrink-0 rounded-lg border border-[#c4161c] px-4 py-2 text-xs font-semibold text-[#c4161c] hover:bg-[#c4161c] hover:text-white transition-all">
              Get Value
            </a>
          </div>
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#c4161c]/10">
              <CreditCard className="h-6 w-6 text-[#c4161c]" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-foreground">Pay Monthly with Tamara</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Split into 3-12 monthly installments. Zero interest.</p>
            </div>
            <div className="flex-shrink-0 text-center">
              <p className="text-lg font-bold text-foreground">&#x20C1; 125</p>
              <p className="text-[10px] text-muted-foreground">/month from</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== BRAND STORY ===== */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 overflow-hidden rounded-2xl">
              <img src="/images/brands/canon-heritage.jpg" alt="Canon heritage" className="w-full object-cover" crossOrigin="anonymous" />
            </div>
            <div className="lg:col-span-7 lg:pl-6">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">Since 1937</p>
              <h2 className="text-2xl font-bold text-foreground lg:text-3xl">The Canon Story</h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                The name "Canon" originates from Kwannon, the Buddhist goddess of mercy. From the original Kwanon prototype in 1934, Canon has grown into the world's #1 interchangeable-lens camera brand. Trusted by NASA, National Geographic, and Hollywood.
              </p>
              <div className="mt-6 flex gap-0 overflow-x-auto">
                {[
                  { year: "1937", text: "Founded in Tokyo" },
                  { year: "1987", text: "EOS autofocus revolution" },
                  { year: "2000", text: "First consumer DSLR" },
                  { year: "2018", text: "EOS R mirrorless" },
                  { year: "2024", text: "R5 II flagship" },
                ].map((t, i, arr) => (
                  <div key={t.year} className="flex min-w-[100px] flex-1 flex-col items-center text-center">
                    <div className="flex items-center w-full">
                      <div className={`h-px flex-1 ${i === 0 ? "bg-transparent" : "bg-[#c4161c]/30"}`} />
                      <div className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[8px] font-bold ${i === arr.length - 1 ? "bg-[#c4161c] text-white" : "border-2 border-[#c4161c]/40 text-[#c4161c]"}`}>
                        {i + 1}
                      </div>
                      <div className={`h-px flex-1 ${i === arr.length - 1 ? "bg-transparent" : "bg-[#c4161c]/30"}`} />
                    </div>
                    <p className="mt-1 text-[10px] font-bold text-foreground">{t.year}</p>
                    <p className="text-[9px] text-muted-foreground">{t.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHY CANON ===== */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-14">
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#c4161c]">The Advantage</p>
          <h2 className="text-2xl font-bold text-foreground lg:text-3xl">Why Photographers Choose Canon</h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border grid-cols-2 lg:grid-cols-3">
          {[
            { title: "RF Lens Ecosystem", desc: "60+ lenses from ultra-wide to 800mm super-telephoto." },
            { title: "Dual Pixel CMOS AF II", desc: "Deep learning AF that tracks eyes, animals, and vehicles." },
            { title: "8K Video Internal", desc: "Cinema-quality 8K RAW. Future-proof content creation." },
            { title: "Legendary Color Science", desc: "Natural skin tones trusted by professionals for decades." },
            { title: "Weather-Sealed Bodies", desc: "Magnesium alloy, 500K shutter actuations. Built to last." },
            { title: "Largest Community", desc: "Millions worldwide. Endless tutorials and inspiration." },
          ].map((f) => (
            <div key={f.title} className="bg-card p-5">
              <div className="mb-2 flex items-center gap-2">
                <Check className="h-4 w-4 text-[#c4161c]" />
                <h3 className="text-sm font-bold text-foreground">{f.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  )
}
