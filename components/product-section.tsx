"use client"

import { useRef } from "react"
import { ProductCard } from "./product-card"
import { ChevronRight } from "lucide-react"

interface ProductSectionProps {
  title: string
  products: Array<{
    id: number
    name: string
    price: number
    originalPrice?: number
    rating: number
    reviews: number
    image: string
    badge?: string
    href?: string
  }>
}

export function ProductSection({ title, products }: ProductSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        <a
          href="#"
          className="group flex items-center gap-1 text-sm font-medium text-primary transition-all hover:gap-2"
        >
          View All
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </a>
      </div>

      {/* Mobile: single-row horizontal scroll, 3rd card peeks ~70% */}
      <div
        ref={scrollRef}
        className="md:hidden scrollbar-hide flex gap-3 overflow-x-auto pb-2"
        style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="flex-shrink-0"
            style={{ width: 'calc((100vw - 2rem - 1.5rem) / 2.3)' }}
          >
            <ProductCard {...product} sku={String(product.id)} />
          </div>
        ))}
      </div>

      {/* Desktop: grid layout */}
      <div className="hidden md:grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'forwards' }}
          >
            <ProductCard {...product} sku={String(product.id)} />
          </div>
        ))}
      </div>
    </section>
  )
}
