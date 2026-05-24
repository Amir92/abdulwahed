"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { ProductCard } from "@/components/product-card"

const newProducts = [
  {
    name: "Canon EOS R6 Mark III",
    price: 9999,
    rating: 5.0,
    reviews: 3,
    image: "/images/plp/mirrorless/canon-r6iii.jpg",
    badge: "Just Launched",
    daysAgo: 5,
  },
  {
    name: "Sony Alpha A7CR",
    price: 8499,
    rating: 4.9,
    reviews: 8,
    image: "/images/plp/mirrorless/sony-a7cr.jpg",
    badge: "New",
    daysAgo: 12,
  },
  {
    name: "Nikon Z6 III",
    price: 8999,
    rating: 4.8,
    reviews: 5,
    image: "/images/plp/mirrorless/nikon-z6iii.jpg",
    badge: "New",
    daysAgo: 18,
  },
  {
    name: "Fujifilm X100VI",
    price: 5999,
    originalPrice: 6499,
    rating: 4.9,
    reviews: 14,
    image: "/images/plp/mirrorless/fujifilm-x100vi.jpg",
    badge: "Trending",
    daysAgo: 21,
  },
  {
    name: "Dyson Purifier Big+Quiet",
    price: 3499,
    rating: 4.7,
    reviews: 7,
    image: "/images/home/prod-dyson-purifier.jpg",
    badge: "New",
    daysAgo: 10,
  },
  {
    name: "Godox LA300R K1 RGB LED",
    price: 1299,
    rating: 4.6,
    reviews: 25,
    image: "/images/home/prod-godox-k1.jpg",
    badge: "New",
    daysAgo: 8,
  },
  {
    name: "Sony ZV-E10 II",
    price: 3299,
    originalPrice: 3699,
    rating: 4.7,
    reviews: 22,
    image: "/images/plp/mirrorless/sony-zve10ii.jpg",
    badge: "Creator Pick",
    daysAgo: 25,
  },
  {
    name: "Kenwood Kitchen Mixer",
    price: 1599,
    originalPrice: 1899,
    rating: 4.5,
    reviews: 18,
    image: "/images/home/prod-kenwood-mixer.jpg",
    badge: "New",
    daysAgo: 14,
  },
]

export function NewArrivals() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" })
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/50">
            <Sparkles className="h-4 w-4 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">New Arrivals</h2>
            <p className="text-xs text-muted-foreground">Latest additions to our store</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="#" className="hidden text-sm font-semibold text-primary hover:underline sm:block">
            View All
          </a>
          <button onClick={() => scroll("left")} className="rounded-full border border-border bg-card p-2 transition-colors hover:bg-secondary">
            <ChevronLeft className="h-4 w-4 text-foreground" />
          </button>
          <button onClick={() => scroll("right")} className="rounded-full border border-border bg-card p-2 transition-colors hover:bg-secondary">
            <ChevronRight className="h-4 w-4 text-foreground" />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="scrollbar-hide flex gap-3 overflow-x-auto pb-2"
      >
        {newProducts.map((p, idx) => (
          <div key={p.name} className="relative w-[180px] flex-shrink-0 sm:w-[200px]">
            <ProductCard
              name={p.name}
              price={p.price}
              originalPrice={p.originalPrice}
              rating={p.rating}
              reviews={p.reviews}
              image={p.image}
              badge={p.badge}
              sku={`newarrival-${idx}`}
            />
            <div className="mt-1 px-1">
              <span className="text-[10px] text-muted-foreground">Added {p.daysAgo} days ago</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
