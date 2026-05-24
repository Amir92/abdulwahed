"use client"

import { Star, Check, ChevronDown, ChevronUp, BadgeCheck, Shield, Copy, Gift, Clock } from "lucide-react"
import { useState, useEffect } from "react"

const compatibleModels = [
  "Canon EOS R3",
  "Canon EOS R5",
  "Canon EOS R5 C",
  "Canon EOS R6",
  "Canon EOS R6 Mark II",
  "Canon EOS R7",
  "Canon EOS R8",
  "Canon EOS R10",
  "Canon EOS R50",
  "Canon EOS R100",
  "Canon EOS R",
  "Canon EOS RP",
]

const highlights = [
  "RF Mount, Full-Frame Format",
  "Aperture Range: f/2.8 to f/22",
  "5-Stop Optical Image Stabilizer",
  "Nano USM AF System",
  "Customizable Control Ring",
  "Fluorine & Air Sphere Coatings",
  "Weather-Sealed Construction",
  "9-Blade Circular Aperture",
]

const specs = [
  { label: "Brand", value: "Canon" },
  { label: "Mount Type", value: "Canon RF" },
  { label: "Focal Length", value: "24-70mm" },
  { label: "Maximum Aperture", value: "f/2.8" },
  { label: "Minimum Aperture", value: "f/22" },
  { label: "Lens Type", value: "Standard Zoom" },
  { label: "Image Stabilization", value: "5-Stop Optical IS" },
  { label: "Filter Size", value: "82mm" },
  { label: "Weight", value: "900g" },
  { label: "Dimensions", value: "88.5 x 125.7mm" },
  { label: "Minimum Focus Distance", value: "0.21m (Wide) / 0.38m (Tele)" },
  { label: "Autofocus", value: "Nano USM" },
  { label: "Diaphragm Blades", value: "9 (Circular)" },
  { label: "Weather Sealing", value: "Yes" },
  { label: "Warranty", value: "3 Years Official Canon Warranty" },
]

export type ProductDetailsProps = {
  /** When set, replaces the demo product title in the main heading. */
  headline?: string
  /** Optional line under the title (e.g. API SKU). */
  skuNote?: string
}

export function ProductDetails(props: ProductDetailsProps = {}) {
  const { headline, skuNote } = props
  const [showAllSpecs, setShowAllSpecs] = useState(false)
  const [couponCopied, setCouponCopied] = useState(false)
  const [countdown, setCountdown] = useState({ days: 2, hours: 14, mins: 32, secs: 15 })

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        let { days, hours, mins, secs } = prev
        secs--
        if (secs < 0) { secs = 59; mins-- }
        if (mins < 0) { mins = 59; hours-- }
        if (hours < 0) { hours = 23; days-- }
        if (days < 0) return { days: 0, hours: 0, mins: 0, secs: 0 }
        return { days, hours, mins, secs }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleCopyCoupon = () => {
    navigator.clipboard.writeText("FD10")
    setCouponCopied(true)
    setTimeout(() => setCouponCopied(false), 2000)
  }

  return (
    <div className="space-y-5 py-1">
      {/* Brand */}
      <div>
        <a href="#" className="text-sm font-medium text-primary hover:underline">
          Visit the Canon Store
        </a>
      </div>

      {/* Title */}
      <h1 className="text-xl font-bold leading-snug text-foreground lg:text-2xl text-balance">
        {headline ??
          "Canon RF 24-70mm F2.8L IS USM Lens - Professional L-Series Standard Zoom Lens"}
      </h1>
      {skuNote ? (
        <p className="mt-1 text-xs text-muted-foreground">{skuNote}</p>
      ) : null}

      {/* Rating */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < 5 ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
            />
          ))}
        </div>
        <a href="#reviews" className="text-sm text-primary hover:underline">
          4.9 (234 ratings)
        </a>
        <span className="text-muted-foreground">|</span>
        <span className="text-sm text-muted-foreground">1,200+ bought in past month</span>
      </div>

      {/* Trust Badges Row */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5">
          <BadgeCheck className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-primary">Authorized Canon Distributor</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 dark:border-green-800 dark:bg-green-950/30">
          <Shield className="h-4 w-4 text-green-600" />
          <span className="text-xs font-semibold text-green-700 dark:text-green-400">3-Year Warranty</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5">
          <span className="text-[10px] font-bold text-red-600">CANON</span>
          <span className="text-xs font-medium text-muted-foreground">Official Partner</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5">
          <span className="text-[10px] font-bold text-foreground">SASO</span>
          <span className="text-xs font-medium text-muted-foreground">Certified</span>
        </div>
      </div>

      {/* Available Offers */}
      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
          Available Offers
        </h3>
        <div className="space-y-2.5">
          <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50/60 p-3 dark:border-green-800 dark:bg-green-950/30">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">%</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Extra 10% OFF with code <span className="font-bold text-primary">FD10</span></p>
              <div className="mt-1 flex items-center gap-2">
                <Clock className="h-3 w-3 text-red-500" />
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  Expires in {countdown.days}d {String(countdown.hours).padStart(2, '0')}h {String(countdown.mins).padStart(2, '0')}m {String(countdown.secs).padStart(2, '0')}s
                </p>
              </div>
            </div>
            <button
              onClick={handleCopyCoupon}
              className="flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95"
            >
              {couponCopied ? (
                <><Check className="h-3 w-3" /> Copied</>
              ) : (
                <><Copy className="h-3 w-3" /> Copy</>
              )}
            </button>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-800 dark:bg-blue-950/30">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">B</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Bank Offer: 5% cashback on Al Rajhi credit cards</p>
              <p className="text-xs text-muted-foreground">Min transaction &#x20C1; 500. Max cashback &#x20C1; 200.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-purple-200 bg-purple-50/60 p-3 dark:border-purple-800 dark:bg-purple-950/30">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">+</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Buy with Canon EOS R6 and save &#x20C1; 800</p>
              <p className="text-xs text-muted-foreground">Combo discount applied at checkout.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-800 dark:bg-amber-950/30">
            <Gift className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">FREE Canon Lens Hood EW-88E <span className="font-bold text-amber-700 dark:text-amber-400">(Worth &#x20C1; 249)</span></p>
              <p className="text-xs text-muted-foreground">Free gift included with this purchase. Auto-added to cart.</p>
            </div>
          </div>
        </div>
      </div>

      <hr className="border-border" />

      {/* Key Features */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Key Features
          </h3>
          <a href="#description" className="text-xs font-semibold text-primary hover:underline">
            Read detailed description
          </a>
        </div>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {highlights.map((h, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground">
              <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
              {h}
            </li>
          ))}
        </ul>
      </div>

      <hr className="border-border" />

      {/* Compatibility */}
      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
          Compatible With
        </h3>
        <div className="flex flex-wrap gap-2">
          {compatibleModels.map((model, i) => (
            <span
              key={i}
              className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              {model}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Compatible with all Canon RF mount cameras
          </p>
          <a href="#compatibility-full" className="text-xs font-semibold text-primary hover:underline">
            View full compatibility list
          </a>
        </div>
      </div>

      <hr className="border-border" />

      {/* Specifications */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Specifications
          </h3>
          <a href="#specifications" className="text-xs font-semibold text-primary hover:underline">
            View all technical specs
          </a>
        </div>
        <div className="overflow-hidden rounded-lg border border-border">
          {specs.slice(0, showAllSpecs ? specs.length : 7).map((spec, i) => (
            <div
              key={i}
              className={`flex text-sm ${i % 2 === 0 ? "bg-secondary/40" : "bg-card"}`}
            >
              <span className="w-[40%] flex-shrink-0 px-4 py-3 font-medium text-foreground">
                {spec.label}
              </span>
              <span className={`px-4 py-3 ${spec.label === "Warranty" ? "font-semibold text-primary" : "text-muted-foreground"}`}>
                {spec.value}
              </span>
            </div>
          ))}
        </div>
        {specs.length > 7 && (
          <button
            onClick={() => setShowAllSpecs(!showAllSpecs)}
            className="mt-3 flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {showAllSpecs ? "Show Less" : `Show All ${specs.length} Specifications`}
            {showAllSpecs ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  )
}
