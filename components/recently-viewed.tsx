"use client"

import { Clock, X, ShoppingCart } from "lucide-react"
import { useState } from "react"
import Image from "next/image"

const recentProducts = [
  { id: 1, name: "Canon EOS R6 Mark II", price: 4999, image: "/images/brands/canon-r6mk2.jpg" },
  { id: 2, name: "DeLonghi Magnifica Evo", price: 2299, image: "/images/home/prod-delonghi-evo.jpg" },
  { id: 3, name: "Dyson V15 Detect", price: 2049, image: "/images/home/prod-dyson-v15.jpg" },
  { id: 4, name: "Canon RF 24-70mm f/2.8L", price: 8499, image: "/images/brands/canon-rf2470.jpg" },
  { id: 5, name: "Dyson Airwrap", price: 1899, image: "/images/home/prod-dyson-airwrap.jpg" },
  { id: 6, name: "Sony Alpha A7IV", price: 8999, image: "/images/plp/mirrorless/sony-a7iv.jpg" },
  { id: 7, name: "Godox AD400Pro", price: 1599, image: "/images/brands/godox-ad400pro.jpg" },
  { id: 8, name: "DeLonghi Dedica Arte", price: 749, image: "/images/home/prod-delonghi-dedica.jpg" },
]

export function RecentlyViewed() {
  const [products, setProducts] = useState(recentProducts)

  const removeProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  if (products.length === 0) return null

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center gap-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-xl font-bold text-foreground">Recently Viewed</h2>
      </div>

      <div className="scrollbar-hide flex gap-3 overflow-x-auto pb-2">
        {products.map((product) => (
          <a
            key={product.id}
            href="#"
            className="group relative flex-shrink-0"
          >
            <div className="relative h-28 w-28 overflow-hidden rounded-xl border border-border bg-secondary/30 sm:h-32 sm:w-32">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2 transition-transform duration-300 group-hover:scale-110"
              />
              <button
                onClick={(e) => {
                  e.preventDefault()
                  removeProduct(product.id)
                }}
                className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity hover:bg-black/70 group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => e.preventDefault()}
                className="absolute bottom-1 right-1 rounded-full bg-primary p-1.5 text-primary-foreground opacity-0 shadow-lg transition-all hover:scale-110 group-hover:opacity-100"
              >
                <ShoppingCart className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-1.5 w-28 sm:w-32">
              <h3 className="truncate text-[11px] font-medium text-foreground transition-colors group-hover:text-primary">
                {product.name}
              </h3>
              <p className="text-xs font-bold text-foreground">&#x20C1; {product.price.toLocaleString()}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
