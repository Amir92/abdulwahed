"use client"

import { useState, useEffect } from "react"
import { Star, ShoppingCart, Heart, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

const deals = [
  {
    name: "Canon EOS R6 Mark II + Godox LA200D LED",
    price: 4999,
    originalPrice: 5899,
    rating: 4.9,
    reviews: 115,
    image: "/images/brands/canon-r6mk2.jpg",
    features: ["Full-frame 24.2MP sensor", "40fps burst shooting", "4K 60p video", "Free Godox LED Light included"],
    sold: 85,
    total: 100,
  },
  {
    name: "DeLonghi Magnifica Evo Automatic Coffee Machine",
    price: 2299,
    originalPrice: 2799,
    rating: 4.8,
    reviews: 122,
    image: "/images/home/prod-delonghi-evo.jpg",
    features: ["Bean-to-cup automatic", "13 grind settings", "LatteCrema milk system", "Touch control panel"],
    sold: 72,
    total: 100,
  },
  {
    name: "Dyson V15 Detect Cordless Vacuum",
    price: 2049,
    originalPrice: 2499,
    rating: 4.7,
    reviews: 127,
    image: "/images/home/prod-dyson-v15.jpg",
    features: ["Laser dust detection", "60 min run time", "LCD screen particle counter", "HEPA filtration"],
    sold: 91,
    total: 100,
  },
  {
    name: "Dyson Airwrap Multi-Styler Complete",
    price: 1899,
    originalPrice: 2199,
    rating: 4.8,
    reviews: 119,
    image: "/images/home/prod-dyson-airwrap.jpg",
    features: ["Coanda air styling", "Multiple attachments", "For all hair types", "Intelligent heat control"],
    sold: 88,
    total: 100,
  },
]

export function DealOfDay() {
  const [timeLeft, setTimeLeft] = useState({ hours: 8, minutes: 45, seconds: 32 })
  const [featured, setFeatured] = useState(0)
  const [wishlisted, setWishlisted] = useState<number[]>([])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev
        if (seconds > 0) seconds--
        else if (minutes > 0) { minutes--; seconds = 59 }
        else if (hours > 0) { hours--; minutes = 59; seconds = 59 }
        return { hours, minutes, seconds }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const deal = deals[featured]
  const discount = Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950/50">
            <Clock className="h-4 w-4 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Deals of the Day</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Ends in</span>
          <div className="flex gap-1">
            {[
              { value: timeLeft.hours, label: "h" },
              { value: timeLeft.minutes, label: "m" },
              { value: timeLeft.seconds, label: "s" },
            ].map((item, i) => (
              <div key={i} className="flex items-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-red-500 text-sm font-bold text-white tabular-nums">
                  {String(item.value).padStart(2, "0")}
                </span>
                {i < 2 && <span className="mx-0.5 text-muted-foreground">:</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* Featured Deal */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="grid gap-6 p-6 md:grid-cols-2">
            <div className="group relative">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary/30">
                <Image
                  src={deal.image}
                  alt={deal.name}
                  fill
                  className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                -{discount}% OFF
              </span>
              <button
                onClick={() =>
                  setWishlisted((prev) =>
                    prev.includes(featured) ? prev.filter((i) => i !== featured) : [...prev, featured]
                  )
                }
                className={`absolute right-3 top-3 rounded-full p-2 transition-all ${
                  wishlisted.includes(featured) ? "bg-red-500 text-white" : "bg-white/90 text-foreground hover:bg-white"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted.includes(featured) ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="flex flex-col justify-center">
              <h3 className="text-xl font-bold text-foreground">{deal.name}</h3>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.floor(deal.rating) ? "fill-yellow-400 text-yellow-400" : "fill-secondary text-secondary"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">({deal.reviews})</span>
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-foreground">&#x20C1; {deal.price.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground line-through">
                  &#x20C1; {deal.originalPrice.toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-emerald-600">
                  Save &#x20C1; {(deal.originalPrice - deal.price).toLocaleString()}
                </span>
              </div>
              <ul className="mt-4 space-y-1.5">
                {deal.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="h-1 w-1 rounded-full bg-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Sold: {deal.sold}/{deal.total}</span>
                  <span className="font-medium text-red-500">Selling fast</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-red-500" style={{ width: `${deal.sold}%` }} />
                </div>
              </div>
              <Button className="mt-5 w-full bg-primary text-primary-foreground hover:opacity-90">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
              <p className="mt-2 text-center text-[10px] text-muted-foreground">
                Split into 4 payments of &#x20C1; {Math.ceil(deal.price / 4)} with Tamara
              </p>
            </div>
          </div>
        </div>

        {/* Deal selector sidebar */}
        <div className="flex flex-row gap-3 overflow-x-auto lg:flex-col lg:overflow-visible">
          {deals.map((d, i) => {
            const disc = Math.round(((d.originalPrice - d.price) / d.originalPrice) * 100)
            return (
              <button
                key={i}
                onClick={() => setFeatured(i)}
                className={`flex flex-shrink-0 items-center gap-3 rounded-xl border p-3 text-left transition-all lg:flex-shrink ${
                  featured === i
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/30">
                  <Image src={d.image} alt={d.name} fill className="object-contain p-1" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">{d.name}</p>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-foreground">&#x20C1; {d.price.toLocaleString()}</span>
                    <span className="rounded bg-red-50 px-1 py-0.5 text-[10px] font-bold text-red-600 dark:bg-red-950/30">
                      -{disc}%
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
