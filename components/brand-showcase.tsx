"use client"

import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRef } from "react"

const brands = [
  {
    name: "Canon",
    logo: "/images/brands/logos/canon.jpg",
    href: "/cameras/brands/canon",
    productCount: 85,
  },
  {
    name: "Sony",
    logo: "/images/brands/logos/sony.jpg",
    href: "#",
    productCount: 72,
  },
  {
    name: "Nikon",
    logo: "/images/brands/logos/nikon.jpg",
    href: "#",
    productCount: 64,
  },
  {
    name: "Dyson",
    logo: "/images/brands/logos/dyson.jpg",
    href: "#",
    productCount: 28,
  },
  {
    name: "DeLonghi",
    logo: "/images/brands/logos/delonghi.jpg",
    href: "#",
    productCount: 45,
  },
  {
    name: "Godox",
    logo: "/images/brands/logos/godox.jpg",
    href: "#",
    productCount: 120,
  },
  {
    name: "Kenwood",
    logo: "/images/brands/logos/kenwood.jpg",
    href: "#",
    productCount: 38,
  },
  {
    name: "Fujifilm",
    logo: "/images/brands/logos/fujifilm.jpg",
    href: "#",
    productCount: 52,
  },
]

export function BrandShowcase() {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -200 : 200
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" })
    }
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Shop by Brand</h2>
        <div className="flex items-center gap-2">
          <a href="#" className="mr-2 text-sm font-semibold text-primary hover:underline">
            View All
          </a>
          <button
            onClick={() => scroll("left")}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
      >
        {brands.map((brand) => (
          <a
            key={brand.name}
            href={brand.href}
            className="group flex min-w-[140px] flex-col items-center rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
          >
            <div className="relative mb-3 h-12 w-24">
              <Image
                src={brand.logo}
                alt={brand.name}
                fill
                className="object-contain grayscale transition-all group-hover:grayscale-0"
              />
            </div>
            <span className="text-xs text-muted-foreground">{brand.productCount} products</span>
          </a>
        ))}
      </div>
    </section>
  )
}
