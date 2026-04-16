"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight, Star, Heart } from "lucide-react"

const bestsellers = [
  {
    id: 201,
    name: "Canon EOS R6 Mark II Body",
    price: 9499,
    originalPrice: 10999,
    rating: 4.9,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop",
    badge: "Best Seller",
  },
  {
    id: 202,
    name: "Sony A7 IV Mirrorless Camera",
    price: 8999,
    originalPrice: 9999,
    rating: 4.8,
    reviews: 189,
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=400&h=400&fit=crop",
  },
  {
    id: 203,
    name: "Canon EOS R5 Body",
    price: 15999,
    rating: 4.9,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
  },
  {
    id: 204,
    name: "Nikon Z8 Mirrorless Body",
    price: 14999,
    originalPrice: 16999,
    rating: 4.9,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1581591524425-c7e0978865fc?w=400&h=400&fit=crop",
  },
  {
    id: 205,
    name: "Sony A7R V Mirrorless Camera",
    price: 14499,
    rating: 4.8,
    reviews: 98,
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=400&h=400&fit=crop",
  },
  {
    id: 206,
    name: "Canon EOS R8 Body",
    price: 6499,
    originalPrice: 7299,
    rating: 4.7,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1564466809058-bf4114d55352?w=400&h=400&fit=crop",
    badge: "New",
  },
  {
    id: 207,
    name: "Nikon Z6 III Mirrorless Body",
    price: 9999,
    rating: 4.8,
    reviews: 87,
    image: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?w=400&h=400&fit=crop",
  },
  {
    id: 208,
    name: "Fujifilm X-T5 Body",
    price: 6799,
    originalPrice: 7499,
    rating: 4.7,
    reviews: 203,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop",
  },
]

export function Bestsellers() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    })
  }

  return (
    <section className="mt-12">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-foreground">
          Explore other bestsellers in Mirrorless Cameras
        </h2>
        <p className="text-sm text-muted-foreground">Based on what customers bought and reviewed</p>
      </div>

      <div className="relative mt-4">
        {/* Scroll Buttons */}
        <button
          onClick={() => scroll("left")}
          className="absolute -left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-card p-2 shadow-lg transition-all hover:border-primary hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => scroll("right")}
          className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-card p-2 shadow-lg transition-all hover:border-primary hover:text-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide"
          style={{ scrollbarWidth: "none" }}
        >
          {bestsellers.map((product, i) => {
            const discount = product.originalPrice
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : 0

            return (
              <a
                key={product.id}
                href="/product/canon-rf-24-70mm"
                className="group w-[190px] flex-shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg opacity-0 animate-slide-up"
                style={{ animationDelay: `${i * 0.06}s`, animationFillMode: "forwards" }}
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-white p-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                  />
                  {product.badge && (
                    <span className="absolute left-2 top-2 rounded bg-brand-gradient px-2 py-0.5 text-xs font-semibold text-white">
                      {product.badge}
                    </span>
                  )}
                  <button className="absolute right-2 top-2 rounded-full bg-white/80 p-1.5 opacity-0 shadow-sm transition-all group-hover:opacity-100 hover:bg-white">
                    <Heart className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" />
                  </button>
                </div>

                {/* Info */}
                <div className="p-3">
                  <h3 className="mb-1 line-clamp-2 text-xs font-medium text-foreground leading-relaxed">
                    {product.name}
                  </h3>
                  <div className="mb-1.5 flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-foreground font-medium">{product.rating}</span>
                    <span className="text-xs text-muted-foreground">({product.reviews})</span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-foreground">
                      &#x20C1; {product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-muted-foreground line-through">
                        {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {discount > 0 && (
                    <span className="mt-1 inline-block text-xs font-medium text-red-500">
                      {discount}% OFF
                    </span>
                  )}
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
