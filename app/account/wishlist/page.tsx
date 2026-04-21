"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { CategoryNav } from "@/components/category-nav"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import {
  Heart,
  ShoppingCart,
  Trash2,
  Share2,
  ChevronRight,
  User,
  ShoppingBag,
  MapPin,
  CreditCard,
  Bell,
  LogOut,
  RotateCcw,
  Gift,
  Shield,
  SlidersHorizontal,
  Check,
  X,
} from "lucide-react"

/* ─── Mock Data ─── */
const user = { name: "Ahmed Al-Rashidi", tier: "Gold", points: 2340 }

const menuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Order History", icon: ShoppingBag, href: "/account/orders" },
      { label: "Returns & Refunds", icon: RotateCcw, href: "/account/returns" },
    ],
  },
  {
    title: "My Account",
    items: [
      { label: "Profile & Settings", icon: User, href: "/account/profile" },
      { label: "Saved Addresses", icon: MapPin, href: "/account/addresses" },
      { label: "Payment Methods", icon: CreditCard, href: "/account/payment" },
      { label: "Wishlist", icon: Heart, href: "/account/wishlist", active: true },
    ],
  },
  {
    title: "Rewards",
    items: [
      { label: "My Points", icon: Gift, href: "#" },
      { label: "Vouchers & Coupons", icon: Gift, href: "#" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "Notifications", icon: Bell, href: "#" },
      { label: "Privacy & Security", icon: Shield, href: "#" },
    ],
  },
]

const initialWishlist = [
  {
    id: 1,
    name: "Canon EOS R6 Mark III Mirrorless Camera",
    price: 4999,
    originalPrice: 5999,
    rating: 4.8,
    reviews: 124,
    image: "/images/products/canon-r6.jpg",
    inStock: true,
    category: "Cameras",
  },
  {
    id: 2,
    name: "DeLonghi Magnifica Evo Coffee Machine",
    price: 2299,
    originalPrice: 2799,
    rating: 4.7,
    reviews: 89,
    image: "/images/products/delonghi.jpg",
    inStock: true,
    category: "Coffee Machines",
  },
  {
    id: 3,
    name: "Dyson V15 Detect Absolute Vacuum",
    price: 2799,
    originalPrice: 3299,
    rating: 4.9,
    reviews: 203,
    image: "/images/products/dyson.jpg",
    inStock: false,
    category: "Vacuum Cleaners",
  },
  {
    id: 4,
    name: "Sony WH-1000XM5 Wireless Headphones",
    price: 1299,
    originalPrice: 1599,
    rating: 4.8,
    reviews: 512,
    image: "/images/products/sony-headphones.jpg",
    inStock: true,
    category: "Audio",
  },
  {
    id: 5,
    name: "Philips Air Fryer XXL 7.3L",
    price: 799,
    originalPrice: 999,
    rating: 4.6,
    reviews: 341,
    image: "/images/products/airfryer.jpg",
    inStock: true,
    category: "Kitchen",
  },
  {
    id: 6,
    name: "Samsung 65\" QLED 4K Smart TV",
    price: 6999,
    originalPrice: 8499,
    rating: 4.7,
    reviews: 178,
    image: "/images/products/samsung-tv.jpg",
    inStock: false,
    category: "TVs",
  },
  {
    id: 7,
    name: "Nikon Z50 II Mirrorless Camera Kit",
    price: 3499,
    originalPrice: 3999,
    rating: 4.5,
    reviews: 67,
    image: "/images/products/nikon-z50.jpg",
    inStock: true,
    category: "Cameras",
  },
  {
    id: 8,
    name: "Breville Barista Express Espresso Machine",
    price: 1899,
    originalPrice: 2299,
    rating: 4.8,
    reviews: 156,
    image: "/images/products/breville.jpg",
    inStock: true,
    category: "Coffee Machines",
  },
]

/* ─── Sidebar Nav ─── */
function SidebarNav() {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      {/* Profile card */}
      <div className="rounded-2xl border border-border bg-card p-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-white font-bold text-lg">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">{user.name}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              {user.tier} Member
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
          <span className="text-xs text-muted-foreground">Reward Points</span>
          <span className="text-sm font-bold text-primary">{user.points.toLocaleString()} pts</span>
        </div>
      </div>

      {/* Nav sections */}
      <nav className="rounded-2xl border border-border bg-card overflow-hidden">
        {menuSections.map((section, si) => (
          <div key={section.title}>
            {si > 0 && <div className="h-px bg-border mx-3" />}
            <div className="px-3 pt-3 pb-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2">{section.title}</p>
            </div>
            {section.items.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 mx-1 mb-0.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  item.active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
                {item.active && <ChevronRight className="ml-auto h-3.5 w-3.5" />}
              </a>
            ))}
            {si === menuSections.length - 1 && (
              <div className="px-1 pb-2 mt-1">
                <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}

/* ─── Wishlist Card ─── */
function WishlistCard({
  item,
  selected,
  onSelect,
  onRemove,
  onAddToCart,
}: {
  item: (typeof initialWishlist)[0]
  selected: boolean
  onSelect: () => void
  onRemove: () => void
  onAddToCart: () => void
}) {
  const [added, setAdded] = useState(false)
  const discount = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)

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
export default function WishlistPage() {
  const [items, setItems] = useState(initialWishlist)
  const [selected, setSelected] = useState<number[]>([])
  const [filter, setFilter] = useState<"all" | "inStock" | "outOfStock">("all")
  const [cartCount, setCartCount] = useState(0)
  const [showShareToast, setShowShareToast] = useState(false)

  const filtered = items.filter((i) =>
    filter === "all" ? true : filter === "inStock" ? i.inStock : !i.inStock
  )

  const inStockCount = items.filter((i) => i.inStock).length
  const outOfStockCount = items.filter((i) => !i.inStock).length

  const toggleSelect = (id: number) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])

  const toggleSelectAll = () =>
    setSelected(selected.length === filtered.length ? [] : filtered.map((i) => i.id))

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
    setSelected((prev) => prev.filter((x) => x !== id))
  }

  const removeSelected = () => {
    setItems((prev) => prev.filter((i) => !selected.includes(i.id)))
    setSelected([])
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
      <CategoryNav />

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
          <SidebarNav />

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
                <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                  Save items you love by tapping the heart icon on any product.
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
