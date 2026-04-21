"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Zap, Star } from "lucide-react"
import Image from "next/image"

const flashDeals = [
  { id: 1, name: "Canon EOS R50 Body", price: 2999, originalPrice: 3499, image: "/images/plp/mirrorless/canon-r50.jpg", rating: 4.6, sold: 71, total: 100 },
  { id: 2, name: "DeLonghi Dedica Arte", price: 749, originalPrice: 899, image: "/images/home/prod-delonghi-dedica.jpg", rating: 4.5, sold: 85, total: 100 },
  { id: 3, name: "Godox AD400Pro Flash", price: 1599, originalPrice: 1999, image: "/images/brands/godox-ad400pro.jpg", rating: 4.6, sold: 62, total: 100 },
  { id: 4, name: "Sony Alpha A6700", price: 4999, originalPrice: 5999, image: "/images/plp/mirrorless/sony-a6700.jpg", rating: 4.7, sold: 44, total: 100 },
  { id: 5, name: "Dyson Airwrap Multi-Styler", price: 1699, originalPrice: 2199, image: "/images/home/prod-dyson-airwrap.jpg", rating: 4.8, sold: 91, total: 100 },
  { id: 6, name: "Canon RF 50mm f/1.8", price: 849, originalPrice: 1099, image: "/images/brands/canon-rf50.jpg", rating: 4.7, sold: 78, total: 100 },
  { id: 7, name: "Nikon Z50 II Body", price: 3599, originalPrice: 4499, image: "/images/plp/mirrorless/nikon-z50ii.jpg", rating: 4.5, sold: 33, total: 100 },
  { id: 8, name: "DeLonghi Eletta Explore", price: 3999, originalPrice: 4799, image: "/images/home/prod-delonghi-eletta.jpg", rating: 4.6, sold: 56, total: 100 },
]

export function FlashDeals() {
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 34, seconds: 56 })
  const scrollRef = useRef<HTMLDivElement>(null)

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

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction === "left" ? -300 : 300, behavior: "smooth" })
    }
  }

  return (
    <section className="py-6">
      <div className="rounded-2xl border border-border bg-card p-4">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-red-500 px-3 py-1.5 text-white">
              <Zap className="h-4 w-4 animate-pulse fill-current" />
              <span className="text-sm font-bold">Flash Deals</span>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-muted-foreground">Ends in</span>
              <span className="font-mono font-bold text-foreground tabular-nums">
                {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => scroll("left")} className="rounded-full border border-border p-2 transition-colors hover:bg-secondary">
              <ChevronLeft className="h-4 w-4 text-foreground" />
            </button>
            <button onClick={() => scroll("right")} className="rounded-full border border-border p-2 transition-colors hover:bg-secondary">
              <ChevronRight className="h-4 w-4 text-foreground" />
            </button>
          </div>
        </div>

        {/* Products Scroll */}
        <div ref={scrollRef} className="scrollbar-hide flex gap-3 overflow-x-auto pb-2">
          {flashDeals.map((deal) => {
            const discount = Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
            return (
              <a key={deal.id} href="#" className="group w-[160px] flex-shrink-0 sm:w-[180px]">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary/30">
                  <Image src={deal.image} alt={deal.name} fill className="object-contain p-2 transition-transform duration-300 group-hover:scale-110" />
                  <span className="absolute left-2 top-2 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    -{discount}%
                  </span>
                </div>
                <h3 className="mt-2 text-xs font-semibold text-foreground line-clamp-2 transition-colors group-hover:text-primary">
                  {deal.name}
                </h3>
                <div className="mt-1 flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-[10px] text-muted-foreground">{deal.rating}</span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-sm font-bold text-foreground">&#x20C1; {deal.price.toLocaleString()}</span>
                  <span className="text-[10px] text-muted-foreground line-through">&#x20C1; {deal.originalPrice.toLocaleString()}</span>
                </div>
                {/* Stock bar */}
                <div className="mt-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${deal.sold}%` }} />
                  </div>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">{deal.sold}% sold</p>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
