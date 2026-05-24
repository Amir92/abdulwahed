"use client"

import { useState, useRef, useCallback } from "react"
import { ChevronUp, ChevronDown, ZoomIn, Share2, Heart } from "lucide-react"

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1581591524425-c7e0978865fc?w=800&h=800&fit=crop",
]

export type ProductGalleryProps = {
  /** When set and non-empty, replaces the demo Unsplash set (e.g. PDP test API gallery URLs). */
  images?: string[];
  productName?: string;
  /** `api`: no Unsplash fallback — show empty state when there are no images. */
  mode?: "demo" | "api";
};

export function ProductGallery(props: ProductGalleryProps = {}) {
  const { images: imagesOverride, productName = "Product", mode = "demo" } = props
  const images =
    imagesOverride && imagesOverride.length > 0
      ? imagesOverride
      : mode === "api"
        ? []
        : FALLBACK_IMAGES

  if (images.length === 0 && mode === "api") {
    return (
      <div className="md:sticky md:top-28">
        <div className="flex aspect-square max-w-[580px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
          <p className="text-sm font-medium text-foreground">No gallery images</p>
          <p className="mt-2 max-w-sm text-xs text-muted-foreground">
            The product API returned no usable <code className="rounded bg-muted px-1">images</code> or{" "}
            <code className="rounded bg-muted px-1">gallery</code> URLs (check media host and paths).
          </p>
        </div>
      </div>
    )
  }
  const [activeImage, setActiveImage] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 })
  const [wishlisted, setWishlisted] = useState(false)
  const [mobileScale, setMobileScale] = useState(1)
  const [mobileOrigin, setMobileOrigin] = useState({ x: 50, y: 50 })
  const initialDistRef = useRef(0)
  const thumbRef = useRef<HTMLDivElement>(null)
  const mobileImgRef = useRef<HTMLDivElement>(null)

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      initialDistRef.current = Math.hypot(dx, dy)
      // Set origin to midpoint
      if (mobileImgRef.current) {
        const rect = mobileImgRef.current.getBoundingClientRect()
        const mx = ((e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left) / rect.width * 100
        const my = ((e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top) / rect.height * 100
        setMobileOrigin({ x: mx, y: my })
      }
    }
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialDistRef.current > 0) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const scale = Math.min(Math.max(dist / initialDistRef.current, 1), 3)
      setMobileScale(scale)
    }
  }, [])

  const handleTouchEnd = useCallback(() => {
    initialDistRef.current = 0
    setMobileScale(1)
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoomPos({ x, y })
  }

  const scrollThumbs = (dir: "up" | "down") => {
    if (!thumbRef.current) return
    thumbRef.current.scrollBy({ top: dir === "up" ? -80 : 80, behavior: "smooth" })
  }

  return (
    <div className="md:sticky md:top-28">
      <div className="flex gap-3">
        {/* Vertical Thumbnails - Hidden on mobile */}
        <div className="hidden md:flex flex-col items-center gap-1">
          <button
            onClick={() => scrollThumbs("up")}
            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <div
            ref={thumbRef}
            className="flex max-h-[500px] flex-col gap-2 overflow-hidden scrollbar-none"
          >
            {images.map((img, i) => (
              <button
                key={i}
                onMouseEnter={() => setActiveImage(i)}
                onClick={() => setActiveImage(i)}
                className={`h-[84px] w-[84px] flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                  activeImage === i
                    ? "border-primary shadow-md"
                    : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`View ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
          <button
            onClick={() => scrollThumbs("down")}
            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Main Image - Desktop only */}
        <div className="hidden md:flex flex-1 flex-col">
          <div
            className="relative aspect-square cursor-crosshair overflow-hidden rounded-xl border border-border bg-white"
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <img
              src={images[activeImage]}
              alt={productName}
              className="h-full w-full object-contain p-4 transition-transform duration-300"
              style={
                zoomed
                  ? { transform: "scale(2.5)", transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                  : undefined
              }
            />
            {!zoomed && (
              <div className="absolute bottom-3 right-3 rounded-full bg-card/80 p-2 text-muted-foreground backdrop-blur-sm">
                <ZoomIn className="h-4 w-4" />
              </div>
            )}
          </div>
        </div>

        {/* Mobile View - Pinch Zoom Only */}
        <div className="md:hidden flex-1 flex flex-col">
          <div
            ref={mobileImgRef}
            className="relative aspect-square overflow-hidden rounded-xl border border-border bg-white touch-none"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={images[activeImage]}
              alt={`${productName} zoom`}
              className="h-full w-full object-contain p-4 transition-transform duration-100"
              style={{
                transform: `scale(${mobileScale})`,
                transformOrigin: `${mobileOrigin.x}% ${mobileOrigin.y}%`,
              }}
            />
            {mobileScale <= 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-card/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
                Pinch to zoom
              </div>
            )}
          </div>
          {/* Thumbnail Strip for Mobile */}
          <div className="mt-3 flex gap-2 overflow-x-auto md:hidden" style={{ scrollbarWidth: "none" }}>
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`h-[56px] w-[56px] flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  activeImage === i ? "border-primary" : "border-transparent opacity-50"
                }`}
              >
                <img src={img} alt={`View ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          {/* Share & Save - Mobile only positioned at bottom */}
          <div className="md:hidden mt-3 flex items-center justify-center gap-6">
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
              <Share2 className="h-4 w-4" /> Share
            </button>
            <button
              onClick={() => setWishlisted(!wishlisted)}
              className={`flex items-center gap-1.5 text-sm transition-colors ${wishlisted ? "text-red-500" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
              {wishlisted ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
