"use client"

import { useState } from "react"
import { ShoppingCart, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export function MobileCartBar() {
  const [addedToCart, setAddedToCart] = useState(false)

  const handleAddToCart = () => {
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <div className="md:hidden fixed bottom-[88px] left-0 right-0 z-40 border-t border-border bg-card shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
      <div className="mx-auto max-w-[1440px] px-4 py-2">
        <Button
          onClick={handleAddToCart}
          className={`w-full h-11 text-base font-semibold transition-all duration-300 ${
            addedToCart
              ? "bg-green-600 hover:bg-green-700"
              : "bg-brand-gradient hover:opacity-90"
          }`}
        >
          {addedToCart ? (
            <span className="flex items-center justify-center gap-2">
              <Check className="h-5 w-5" /> Added to Cart
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <ShoppingCart className="h-5 w-5" /> Add to Cart
            </span>
          )}
        </Button>
      </div>
    </div>
  )
}
