"use client"

import { useState } from "react"
import { ShoppingCart, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAddToCart } from "@/components/cart/use-add-to-cart"
import { Loader2 } from "lucide-react"

type MobileCartBarProps = {
  sku: string
}

export function MobileCartBar({ sku }: MobileCartBarProps) {
  const { pending, addedToCart, addToCart } = useAddToCart(sku)

  return (
    <div className="md:hidden fixed bottom-[88px] left-0 right-0 z-40 border-t border-border bg-card shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
      <div className="mx-auto max-w-[1440px] px-4 py-2">
        <Button
          onClick={() => addToCart(1)}
          disabled={pending || !sku}
          className={`w-full h-11 text-base font-semibold transition-all duration-300 ${
            addedToCart
              ? "bg-green-600 hover:bg-green-700"
              : "bg-brand-gradient hover:opacity-90"
          }`}
        >
          {pending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Adding…
            </span>
          ) : addedToCart ? (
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
