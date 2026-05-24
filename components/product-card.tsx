"use client"

import { useState, useEffect } from "react"
import { Heart, Star, Truck, ShoppingCart, Eye } from "lucide-react"
import { isSkuWishlisted, toggleWishlistSkuInStorage } from "@/lib/wishlist/local-wishlist"

interface ProductCardProps {
  name: string
  price: number
  originalPrice?: number
  rating: number
  reviews: number
  image: string
  badge?: string
  expressDelivery?: boolean
  href?: string
  specs?: string[]
  /** When set, heart saves to `localStorage.wishlist` (same key as legacy). */
  sku?: string
  category?: string
  inStock?: boolean
}

export function ProductCard({
  name,
  price,
  originalPrice,
  rating,
  reviews,
  image,
  badge,
  expressDelivery = true,
  href,
  specs,
  sku,
  category,
  inStock = true,
}: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    if (sku) setIsWishlisted(isSkuWishlisted(sku))
  }, [sku])

  const onWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!sku) return
    const next = toggleWishlistSkuInStorage(sku, {
      name,
      price,
      originalPrice: originalPrice ?? price,
      rating,
      reviews,
      image,
      inStock,
      category: category ?? "",
    })
    setIsWishlisted(next)
  }
  
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0

  const Wrapper = href ? 'a' : 'div'
  const wrapperProps = href ? { href } : {}

  return (
    <Wrapper
      {...wrapperProps}
      className="group relative flex flex-col overflow-hidden rounded-xl bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badge */}
      {badge && (
        <span className="absolute left-2 top-2 z-10 rounded-md bg-brand-gradient px-2 py-1 text-xs font-semibold text-white shadow-lg">
          {badge}
        </span>
      )}

      {/* Action Buttons */}
      <div className="absolute right-2 top-2 z-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={onWishlistClick}
          disabled={!sku}
          title={sku ? (isWishlisted ? "Remove from wishlist" : "Save to wishlist") : "Wishlist needs product SKU"}
          className={`rounded-full p-2 shadow-md transition-all duration-300 ${
            !sku ? "cursor-not-allowed opacity-40" : ""
          } ${
            isWishlisted 
              ? 'bg-red-500 text-white scale-110' 
              : 'bg-white/90 text-foreground opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-110'
          }`}
        >
          <Heart className={`h-4 w-4 transition-transform ${isWishlisted ? 'fill-current animate-bounce-subtle' : ''}`} />
        </button>
        <button className="rounded-full bg-white/90 p-2 opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100 hover:bg-white hover:scale-110">
          <Eye className="h-4 w-4 text-foreground" />
        </button>
      </div>

      {/* Image with overlay */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-secondary/30 to-secondary/60 p-2">
        <img
          src={image || "/placeholder.svg"}
          alt={name}
          className={`h-full w-full object-contain transition-all duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
        />
        
        {/* Quick Add overlay */}
        <div className={`absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-black/60 to-transparent p-3 transition-all duration-300 ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
          <button className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-foreground shadow-lg transition-transform hover:scale-105">
            <ShoppingCart className="h-4 w-4" />
            Quick Add
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-2 md:p-3">
        {/* Express Badge - hidden on mobile */}
        {expressDelivery && (
          <div className="hidden md:flex mb-2 items-center gap-1">
            <Truck className="h-3 w-3 text-primary" />
            <span className="text-xs font-medium text-primary">Express</span>
          </div>
        )}

        {/* Name - single line on mobile */}
        <h3 className="line-clamp-1 md:line-clamp-2 text-xs md:text-sm font-medium text-foreground transition-colors group-hover:text-primary mb-1 md:mb-2">
          {name}
        </h3>

        {/* Rating - compact on mobile */}
        <div className="mb-1 md:mb-2 flex items-center gap-0.5 md:gap-1">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`h-2.5 w-2.5 md:h-3 md:w-3 transition-all duration-300 ${
                  i < Math.floor(rating) 
                    ? 'fill-yellow-400 text-yellow-400' 
                    : 'fill-gray-200 text-gray-200'
                }`}
              />
            ))}
          </div>
          <span className="text-[9px] md:text-xs text-muted-foreground">
            ({reviews})
          </span>
        </div>

        {/* Price */}
        <div className="mt-auto">
          <div className="flex items-baseline gap-1 md:gap-2">
            <span className="text-base md:text-lg font-bold text-foreground transition-colors group-hover:text-primary">
              &#x20C1; {price.toFixed(2)}
            </span>
            {discount > 0 && (
              <span className="animate-pulse rounded bg-red-100 px-1 md:px-1.5 py-0.5 text-[9px] md:text-xs font-semibold text-red-600">
                -{discount}%
              </span>
            )}
          </div>
          {originalPrice && (
            <span className="text-[9px] md:text-xs text-muted-foreground line-through">
              &#x20C1; {originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Spec pills - hidden on mobile, visible on desktop */}
        {specs && specs.length > 0 && (
          <div className="hidden md:flex mt-2 flex-wrap gap-1">
            {specs.slice(0, 2).map((spec) => (
              <span key={spec} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {spec}
              </span>
            ))}
          </div>
        )}
      </div>
    </Wrapper>
  )
}
