"use client"

import { useState, useEffect } from "react"
import { ShoppingCart, Check, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAddToCart } from "@/components/cart/use-add-to-cart"
import { Loader2 } from "lucide-react"

type StickyCartBarProps = {
  sku: string
  /** API PDP: drive labels from product JSON; omit for static demo copy. */
  summary?: {
    title: string
    imageUrl?: string | null
    price?: { amount: number; original_amount: number; currency: string } | null
    ratingAverage?: number
    inStockLabel?: string | null
  }
}

function formatStickyPrice(amount: number, currency: string): string {
  const formatted = amount.toLocaleString("en-SA", { maximumFractionDigits: 0 })
  if (currency === "SAR") return `\u20c1 ${formatted}`
  return `${formatted} ${currency}`
}

export function StickyCartBar({ sku, summary }: StickyCartBarProps) {
  const [visible, setVisible] = useState(false)
  const { pending, addedToCart, addToCart } = useAddToCart(sku)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 600)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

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
            {summary?.imageUrl ? (
              <img
                src={summary.imageUrl}
                alt={summary.title}
                className="h-full w-full object-contain p-1"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="h-full w-full bg-muted" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {summary?.title ?? "Canon RF 24-70mm F2.8L IS USM"}
            </p>
            <div className="flex items-center gap-2">
              {summary?.ratingAverage != null ? (
                <div className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-muted-foreground">{summary.ratingAverage.toFixed(1)}</span>
                </div>
              ) : !summary ? (
                <div className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-muted-foreground">4.9</span>
                </div>
              ) : null}
              {summary?.inStockLabel ? (
                <span className="text-xs font-medium text-green-600">{summary.inStockLabel}</span>
              ) : !summary ? (
                <span className="text-xs text-green-600 font-medium">In Stock</span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            {summary?.price ? (
              <>
                <span className="text-lg font-bold text-foreground">
                  {formatStickyPrice(summary.price.amount, summary.price.currency)}
                </span>
                {summary.price.original_amount > summary.price.amount ? (
                  <span className="ml-2 text-sm text-muted-foreground line-through">
                    {formatStickyPrice(summary.price.original_amount, summary.price.currency)}
                  </span>
                ) : null}
              </>
            ) : !summary ? (
              <>
                <span className="text-lg font-bold text-foreground">&#x20C1; 8,499</span>
                <span className="ml-2 text-sm text-muted-foreground line-through">&#x20C1; 9,499</span>
              </>
            ) : null}
          </div>
          <Button
            onClick={() => addToCart(1)}
            disabled={pending || !sku}
            size="lg"
            className={`whitespace-nowrap transition-all duration-300 ${
              addedToCart
                ? "bg-green-600 hover:bg-green-700"
                : "bg-brand-gradient hover:opacity-90"
            }`}
          >
            {pending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
              </span>
            ) : addedToCart ? (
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
