"use client"

import { useState, useEffect } from "react"
import { ShoppingCart, Check, Star } from "lucide-react"
import { Button } from "@/components/ui/button"

export function StickyCartBar() {
  const [visible, setVisible] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 600)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleAddToCart = () => {
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <div
      className={`hidden md:block fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
        {/* Product Info */}
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-white">
            <img
              src="https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=100&h=100&fit=crop"
              alt="Canon RF 24-70mm"
              className="h-full w-full object-contain p-1"
              crossOrigin="anonymous"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              Canon RF 24-70mm F2.8L IS USM
            </p>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs text-muted-foreground">4.9</span>
              </div>
              <span className="text-xs text-green-600 font-medium">In Stock</span>
            </div>
          </div>
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <span className="text-lg font-bold text-foreground">&#x20C1; 8,499</span>
            <span className="ml-2 text-sm text-muted-foreground line-through">&#x20C1; 9,499</span>
          </div>
          <Button
            onClick={handleAddToCart}
            size="lg"
            className={`whitespace-nowrap transition-all duration-300 ${
              addedToCart
                ? "bg-green-600 hover:bg-green-700"
                : "bg-brand-gradient hover:opacity-90"
            }`}
          >
            {addedToCart ? (
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4" /> Added
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
