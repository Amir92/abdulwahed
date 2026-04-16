"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"

const recentlyViewed = [
  {
    id: 301,
    name: "Canon RF 50mm F1.2L USM",
    price: 9699,
    rating: 4.8,
    reviews: 120,
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=300&h=300&fit=crop",
  },
  {
    id: 302,
    name: "Canon EOS R6 Mark II Body",
    price: 9499,
    originalPrice: 10999,
    rating: 4.9,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&h=300&fit=crop",
  },
  {
    id: 303,
    name: "Canon Speedlite EL-5",
    price: 1999,
    originalPrice: 2199,
    rating: 4.6,
    reviews: 54,
    image: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?w=300&h=300&fit=crop",
  },
  {
    id: 304,
    name: "Canon RF 70-200mm F2.8L IS USM",
    price: 11499,
    originalPrice: 12999,
    rating: 4.9,
    reviews: 98,
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=300&h=300&fit=crop",
  },
  {
    id: 305,
    name: "Peak Design Slide Camera Strap",
    price: 279,
    rating: 4.7,
    reviews: 430,
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop",
  },
  {
    id: 306,
    name: "SanDisk 128GB Extreme PRO CFexpress",
    price: 599,
    originalPrice: 749,
    rating: 4.8,
    reviews: 567,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=300&h=300&fit=crop",
  },
]

export function RecentlyViewed() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({
      left: dir === "left" ? -280 : 280,
      behavior: "smooth",
    })
  }

  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Recently Viewed</h2>
          <p className="text-sm text-muted-foreground">Items you looked at recently</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            className="rounded-full border border-border p-2 transition-all hover:border-primary hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="rounded-full border border-border p-2 transition-all hover:border-primary hover:text-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {recentlyViewed.map((product) => {
          const discount = product.originalPrice
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0

          return (
            <a
              key={product.id}
              href="#"
              className="group w-[170px] flex-shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-square overflow-hidden bg-white p-2">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                  crossOrigin="anonymous"
                />
              </div>
              <div className="p-3">
                <h3 className="mb-1 line-clamp-2 text-xs font-medium text-foreground leading-relaxed">
                  {product.name}
                </h3>
                <div className="mb-1 flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-medium text-foreground">{product.rating}</span>
                  <span className="text-xs text-muted-foreground">({product.reviews})</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-sm font-bold text-foreground">
                    &#x20C1; {product.price.toLocaleString()}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-xs text-muted-foreground line-through">
                      {product.originalPrice?.toLocaleString()}
                    </span>
                    <span className="text-xs font-medium text-red-500">{discount}% OFF</span>
                  </div>
                )}
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}
