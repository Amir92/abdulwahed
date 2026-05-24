"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react"
import { ProductCard } from "@/components/product-card"

const topSellers = [
  {
    rank: 1,
    name: "Canon EOS R6 II + Godox LED",
    price: 4999,
    originalPrice: 5899,
    rating: 4.9,
    reviews: 115,
    image: "/images/brands/canon-r6mk2.jpg",
    badge: "Best Seller",
  },
  {
    rank: 2,
    name: "Canon RF 24-70mm f/2.8L IS USM",
    price: 8499,
    originalPrice: 9299,
    rating: 4.8,
    reviews: 58,
    image: "/images/brands/canon-rf2470.jpg",
  },
  {
    rank: 3,
    name: "Canon EOS RP + RF 24-105mm Kit",
    price: 3999,
    originalPrice: 4499,
    rating: 4.7,
    reviews: 72,
    image: "/images/brands/canon-eosrp.jpg",
  },
  {
    rank: 4,
    name: "DeLonghi Magnifica Evo",
    price: 2299,
    originalPrice: 2799,
    rating: 4.8,
    reviews: 122,
    image: "/images/home/prod-delonghi-evo.jpg",
    badge: "Best Seller",
  },
  {
    rank: 5,
    name: "Dyson V15 Detect",
    price: 2049,
    originalPrice: 2499,
    rating: 4.7,
    reviews: 127,
    image: "/images/home/prod-dyson-v15.jpg",
  },
  {
    rank: 6,
    name: "Godox AD400Pro Flash",
    price: 1799,
    originalPrice: 1999,
    rating: 4.6,
    reviews: 143,
    image: "/images/brands/godox-ad400pro.jpg",
  },
  {
    rank: 7,
    name: "DeLonghi Dedica Arte",
    price: 749,
    originalPrice: 899,
    rating: 4.5,
    reviews: 331,
    image: "/images/home/prod-delonghi-dedica.jpg",
  },
  {
    rank: 8,
    name: "Dyson Airwrap Multi-Styler",
    price: 1899,
    originalPrice: 2199,
    rating: 4.8,
    reviews: 119,
    image: "/images/home/prod-dyson-airwrap.jpg",
  },
  {
    rank: 9,
    name: "Canon EOS R8 Body",
    price: 5299,
    originalPrice: 5799,
    rating: 4.7,
    reviews: 49,
    image: "/images/plp/mirrorless/canon-r8.jpg",
  },
  {
    rank: 10,
    name: "DeLonghi Eletta Explore",
    price: 4299,
    originalPrice: 4799,
    rating: 4.6,
    reviews: 56,
    image: "/images/home/prod-delonghi-eletta.jpg",
  },
]

export function TopSellers() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" })
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/50">
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Top Sellers</h2>
            <p className="text-xs text-muted-foreground">Most popular with our customers</p>
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button onClick={() => scroll("left")} className="rounded-full border border-border bg-card p-2 transition-colors hover:bg-secondary">
            <ChevronLeft className="h-4 w-4 text-foreground" />
          </button>
          <button onClick={() => scroll("right")} className="rounded-full border border-border bg-card p-2 transition-colors hover:bg-secondary">
            <ChevronRight className="h-4 w-4 text-foreground" />
          </button>
        </div>
      </div>
      {/* Mobile: horizontal scroll, 3rd card peeks ~70% */}
      <div
        ref={scrollRef}
        className="md:hidden scrollbar-hide flex gap-3 overflow-x-auto pb-2"
        style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
      >
        {topSellers.map((p) => (
          <div
            key={p.rank}
            className="relative flex-shrink-0"
            style={{ width: 'calc((100vw - 2rem - 1.5rem) / 2.3)' }}
          >
            <div className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
              {p.rank}
            </div>
            <ProductCard
              name={p.name}
              price={p.price}
              originalPrice={p.originalPrice}
              rating={p.rating}
              reviews={p.reviews}
              image={p.image}
              badge={p.badge}
              sku={`topseller-${p.rank}`}
            />
          </div>
        ))}
      </div>

      {/* Desktop: same grid layout as other product sections */}
      <div className="hidden md:grid grid-cols-4 gap-3 lg:grid-cols-5 xl:grid-cols-6">
        {topSellers.map((p, index) => (
          <div
            key={p.rank}
            className="relative opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'forwards' }}
          >
            <div className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
              {p.rank}
            </div>
            <ProductCard
              name={p.name}
              price={p.price}
              originalPrice={p.originalPrice}
              rating={p.rating}
              reviews={p.reviews}
              image={p.image}
              badge={p.badge}
              sku={`topseller-${p.rank}`}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
