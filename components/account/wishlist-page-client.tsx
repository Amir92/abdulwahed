"use client"

import { useState, useEffect } from "react"
import type { AccountCustomerView } from "@/lib/customer/account-mappers"
import type { WishlistPageItem } from "@/lib/wishlist/local-wishlist"
import {
  readWishlistItemsFromStorage,
  removeWishlistSkusFromStorage,
} from "@/lib/wishlist/local-wishlist"
import { HeaderV2 } from "@/components/header-v2"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import { AccountSidebarNav } from "@/components/account/account-sidebar-nav"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import {
  Heart,
  ShoppingCart,
  Trash2,
  Share2,
  ChevronRight,
  SlidersHorizontal,
  Check,
  X,
} from "lucide-react"

/* ─── Wishlist Card ─── */
function WishlistCard({
  item,
  selected,
  onSelect,
  onRemove,
  onAddToCart,
}: {
  item: WishlistPageItem
  selected: boolean
  onSelect: () => void
  onRemove: () => void
  onAddToCart: () => void
}) {
  const [added, setAdded] = useState(false)
  const discount =
    item.originalPrice > 0
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0

  const handleAdd = () => {
    if (!item.inStock) return
    setAdded(true)
    onAddToCart()
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className={`relative rounded-2xl border bg-card transition-all duration-200 overflow-hidden ${selected ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/30 hover:shadow-md"}`}>
      {/* Select checkbox */}
      <button
        onClick={onSelect}
        style={{ minHeight: 0, minWidth: 0 }}
        className={`absolute left-2.5 top-2.5 z-10 flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all ${
          selected ? "border-primary bg-primary text-white" : "border-border bg-card"
        }`}
      >
        {selected && <Check className="h-3 w-3" />}
      </button>

      {/* Out of stock overlay */}
      {!item.inStock && (
        <div className="absolute inset-0 z-10 rounded-2xl bg-background/60 backdrop-blur-[1px] flex items-center justify-center">
          <span className="rounded-full bg-foreground/90 px-3 py-1 text-xs font-bold text-background">Out of Stock</span>
        </div>
      )}

      {/* Discount badge */}
      {discount > 0 && item.inStock && (
        <div className="absolute right-2.5 top-2.5 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
          -{discount}%
        </div>
      )}

      {/* Image */}
      <div className="relative aspect-square bg-secondary/30 overflow-hidden">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-contain p-3"
          onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg" }}
        />
      </div>

      {/* Content */}
      <div className="p-3">
        <p className="text-[10px] font-medium text-muted-foreground mb-1">{item.category}</p>
        <h3 className="text-sm font-semibold text-foreground line-clamp-2 leading-snug mb-2">{item.name}</h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className={`h-3 w-3 ${i < Math.floor(item.rating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-[10px] text-muted-foreground">({item.reviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="text-base font-bold text-foreground">&#x20C1; {item.price.toLocaleString()}</span>
          <span className="text-xs text-muted-foreground line-through">&#x20C1; {item.originalPrice.toLocaleString()}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={handleAdd}
            disabled={!item.inStock}
            className={`flex-1 h-8 rounded-xl text-xs font-semibold transition-all ${
              added
                ? "bg-green-500 text-white"
                : "bg-brand-gradient text-white hover:opacity-90"
            } disabled:opacity-40`}
          >
            {added ? (
              <><Check className="h-3.5 w-3.5 mr-1" /> Added</>
            ) : (
              <><ShoppingCart className="h-3.5 w-3.5 mr-1" /> Add to Cart</>
            )}
          </Button>
          <button
            onClick={onRemove}
            style={{ minHeight: 0, minWidth: 0 }}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border text-muted-foreground hover:border-red-300 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main Page ─── */
export function WishlistPageClient({ customer }: { customer: AccountCustomerView | null }) {
  const [items, setItems] = useState<WishlistPageItem[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [filter, setFilter] = useState<"all" | "inStock" | "outOfStock">("all")
  const [cartCount, setCartCount] = useState(0)
  const [showShareToast, setShowShareToast] = useState(false)

  const refresh = () => setItems(readWishlistItemsFromStorage())

  useEffect(() => {
    refresh()
    const onStorage = (e: StorageEvent) => {
      if (e.key === "wishlist" || e.key === null) refresh()
    }
    const onLocal = () => refresh()
    window.addEventListener("storage", onStorage)
    window.addEventListener("awh-wishlist-changed", onLocal)
    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("awh-wishlist-changed", onLocal)
    }
  }, [])

  const filtered = items.filter((i) =>
    filter === "all" ? true : filter === "inStock" ? i.inStock : !i.inStock
  )

  const inStockCount = items.filter((i) => i.inStock).length
  const outOfStockCount = items.filter((i) => !i.inStock).length

  const toggleSelect = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const toggleSelectAll = () =>
    setSelected(selected.length === filtered.length ? [] : filtered.map((i) => i.id))

  const removeItem = (id: string) => {
    const row = items.find((i) => i.id === id)
    if (row) removeWishlistSkusFromStorage([row.sku])
    refresh()
    setSelected((prev) => prev.filter((x) => x !== id))
  }

  const removeSelected = () => {
    const skus = items.filter((i) => selected.includes(i.id)).map((i) => i.sku)
    removeWishlistSkusFromStorage(skus)
    setSelected([])
    refresh()
  }

  const addAllToCart = () => {
    const toAdd = selected.length > 0
      ? items.filter((i) => selected.includes(i.id) && i.inStock)
      : items.filter((i) => i.inStock)
    setCartCount((c) => c + toAdd.length)
    if (selected.length > 0) setSelected([])
  }

  const shareWishlist = () => {
    setShowShareToast(true)
    setTimeout(() => setShowShareToast(false), 2500)
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <HeaderV2 />

      <main className="container mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-8">
        {/* Breadcrumb */}
        <nav className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3 w-3" />
          <a href="/account" className="hover:text-primary transition-colors">Account</a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Wishlist</span>
        </nav>

        <div className="flex gap-6">
          <AccountSidebarNav customer={customer} activeLabel="Wishlist" />

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                  My Wishlist
                  <span className="text-sm font-normal text-muted-foreground">({items.length} items)</span>
                </h1>
              </div>
              <button
                onClick={shareWishlist}
                style={{ minHeight: 0 }}
                className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share List
              </button>
            </div>

            {/* Share toast */}
            {showShareToast && (
              <div className="mb-3 flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-4 py-2.5 text-sm text-green-700">
                <Check className="h-4 w-4" />
                Wishlist link copied to clipboard!
              </div>
            )}

            {/* Toolbar */}
            {items.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3">
                {/* Filter tabs */}
                <div className="flex items-center gap-1">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                  {[
                    { key: "all", label: `All (${items.length})` },
                    { key: "inStock", label: `In Stock (${inStockCount})` },
                    { key: "outOfStock", label: `Out of Stock (${outOfStockCount})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key as typeof filter)}
                      style={{ minHeight: 0 }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                        filter === f.key
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Bulk actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleSelectAll}
                    style={{ minHeight: 0 }}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {selected.length === filtered.length && filtered.length > 0 ? "Deselect All" : "Select All"}
                  </button>
                  {selected.length > 0 && (
                    <>
                      <span className="text-border">|</span>
                      <span className="text-xs text-muted-foreground">{selected.length} selected</span>
                      <button
                        onClick={removeSelected}
                        style={{ minHeight: 0 }}
                        className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </>
                  )}
                  <Button
                    onClick={addAllToCart}
                    className="h-7 rounded-lg bg-brand-gradient px-3 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    {selected.length > 0 ? `Add ${selected.length} to Cart` : "Add All to Cart"}
                  </Button>
                </div>
              </div>
            )}

            {/* Grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4">
                {filtered.map((item) => (
                  <WishlistCard
                    key={item.id}
                    item={item}
                    selected={selected.includes(item.id)}
                    onSelect={() => toggleSelect(item.id)}
                    onRemove={() => removeItem(item.id)}
                    onAddToCart={() => setCartCount((c) => c + 1)}
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              /* Empty state - no items at all */
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-16 px-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                  <Heart className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-base font-bold text-foreground mb-1">Your wishlist is empty</h3>
                <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
                  Items you save with the heart icon are stored in this browser (same as the legacy site). Clear site data or use another device and the list starts empty.
                </p>
                <Button asChild className="bg-brand-gradient text-white rounded-xl px-6 h-10">
                  <a href="/">Start Shopping</a>
                </Button>
              </div>
            ) : (
              /* No results for current filter */
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-12 text-center">
                <X className="h-8 w-8 text-muted-foreground mb-3" />
                <p className="text-sm font-medium text-foreground">No items match this filter</p>
                <button onClick={() => setFilter("all")} className="mt-2 text-sm text-primary hover:underline">
                  Show all items
                </button>
              </div>
            )}

            {/* Cart added notification */}
            {cartCount > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-primary/10 border border-primary/20 px-4 py-3 text-sm text-primary">
                <ShoppingCart className="h-4 w-4" />
                <span><span className="font-bold">{cartCount} item{cartCount > 1 ? "s" : ""}</span> added to your cart.</span>
                <a href="/cart" className="ml-auto font-semibold underline underline-offset-2">View Cart</a>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
