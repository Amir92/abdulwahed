"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import Image from "next/image"
import {
  Trash2,
  Plus,
  Minus,
  ChevronRight,
  Tag,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  X,
  Star,
  Gift,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface CartItem {
  id: number
  name: string
  image: string
  price: number
  originalPrice?: number
  qty: number
  variant?: string
  badge?: string
  expressDelivery?: boolean
}

const initialCart: CartItem[] = [
  {
    id: 1,
    name: "Canon EOS R6 Mark III Mirrorless Camera Body",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
    price: 4999,
    originalPrice: 5999,
    qty: 1,
    variant: "Body Only",
    badge: "Best Seller",
    expressDelivery: true,
  },
  {
    id: 2,
    name: "DeLonghi Magnifica Evo Automatic Coffee Machine",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",
    price: 2299,
    originalPrice: 2799,
    qty: 1,
    variant: "Titanium Black",
    expressDelivery: true,
  },
  {
    id: 3,
    name: "Dyson V15 Detect Absolute Vacuum Cleaner",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
    price: 2999,
    qty: 2,
    variant: "Yellow/Nickel",
    expressDelivery: false,
  },
]

const availableCoupons = [
  { code: "EID10", discount: "10% off", desc: "10% off on all orders", min: "Min. order &#x20C1; 500", expiry: "Expires Apr 10" },
  { code: "WELCOME5", discount: "5% off", desc: "5% off for new customers", min: "No minimum order", expiry: "Expires Apr 30" },
  { code: "FREESHIP", discount: "Free shipping", desc: "Free shipping on any order", min: "No minimum order", expiry: "Expires Apr 15" },
]

const recommendedProducts = [
  { id: 101, name: "Canon RF 50mm f/1.8 STM Lens", price: 999, originalPrice: 1299, rating: 4.8, reviews: 342, image: "https://images.unsplash.com/photo-1606986628252-5c2dce53e0a6?w=400&q=80" },
  { id: 102, name: "SanDisk 128GB Extreme Pro SD Card", price: 189, originalPrice: 249, rating: 4.9, reviews: 1204, image: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=400&q=80" },
  { id: 103, name: "Peak Design Camera Strap", price: 449, originalPrice: 549, rating: 4.7, reviews: 215, image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&q=80" },
  { id: 104, name: "Godox SL60W LED Video Light", price: 699, originalPrice: 899, rating: 4.6, reviews: 178, image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80" },
  { id: 105, name: "Joby GorillaPod 5K Tripod", price: 379, originalPrice: 449, rating: 4.5, reviews: 523, image: "https://images.unsplash.com/photo-1480365501497-199581be0e66?w=400&q=80" },
]

const trustBadges = [
  { icon: Truck, label: "Free Delivery", sub: "Orders over &#x20C1; 49" },
  { icon: ShieldCheck, label: "Secure Payment", sub: "100% protected" },
  { icon: RotateCcw, label: "Easy Returns", sub: "30-day policy" },
]

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(initialCart)
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<typeof availableCoupons[0] | null>(null)
  const [couponError, setCouponError] = useState("")
  const [showOrderSummary, setShowOrderSummary] = useState(false)
  const [showOffersModal, setShowOffersModal] = useState(false)

  const updateQty = (id: number, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
      )
    )
  }

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const savings = items.reduce(
    (sum, item) => sum + ((item.originalPrice ?? item.price) - item.price) * item.qty,
    0
  )
  const couponDiscount = appliedCoupon?.code === "FREESHIP"
    ? 0
    : appliedCoupon
    ? Math.round(subtotal * (appliedCoupon.code === "EID10" ? 0.1 : 0.05))
    : 0
  const shipping = appliedCoupon?.code === "FREESHIP" ? 0 : subtotal >= 49 ? 0 : 29
  const total = subtotal - couponDiscount + shipping

  const applyCoupon = (code?: string) => {
    const c = (code ?? couponCode).toUpperCase()
    const found = availableCoupons.find((cp) => cp.code === c)
    if (found) {
      setAppliedCoupon(found)
      setCouponCode(found.code)
      setCouponError("")
      setShowOffersModal(false)
    } else {
      setAppliedCoupon(null)
      setCouponError("Invalid coupon code.")
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode("")
    setCouponError("")
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <HeaderV2 />
        <main className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6 flex flex-col items-center justify-center text-center gap-6 min-h-[60vh]">
          <div className="rounded-full bg-secondary p-8">
            <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Your cart is empty</h2>
          <p className="text-muted-foreground max-w-sm">
            Looks like you haven&apos;t added anything yet. Start shopping to fill it up!
          </p>
          <Button asChild className="bg-brand-gradient text-white px-8 h-12 rounded-xl">
            <a href="/">Continue Shopping</a>
          </Button>
        </main>
        <Footer />
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-foreground">Cart ({items.length} items)</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* LEFT - Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => {
              const discountPct = item.originalPrice
                ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                : 0
              return (
                <div key={item.id} className="rounded-2xl border border-border bg-card p-3 md:p-4 flex gap-3 md:gap-4">
                  <div className="relative h-24 w-24 md:h-32 md:w-32 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                    {item.badge && (
                      <span className="absolute top-1 left-1 rounded-md bg-brand-gradient px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                    <h3 className="text-sm md:text-base font-semibold text-foreground line-clamp-2 leading-snug">
                      {item.name}
                    </h3>
                    {item.variant && (
                      <span className="text-xs text-muted-foreground">
                        Variant: <span className="font-medium text-foreground">{item.variant}</span>
                      </span>
                    )}
                    {item.expressDelivery && (
                      <div className="flex items-center gap-1">
                        <Truck className="h-3 w-3 text-primary" />
                        <span className="text-xs font-medium text-primary">Express Delivery</span>
                      </div>
                    )}

                    <div className="flex items-baseline gap-2 mt-auto">
                      <span className="text-base md:text-lg font-bold text-foreground">
                        &#x20C1; {(item.price * item.qty).toLocaleString()}
                      </span>
                      {item.originalPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          &#x20C1; {(item.originalPrice * item.qty).toLocaleString()}
                        </span>
                      )}
                      {discountPct > 0 && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                          -{discountPct}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/50 p-1">
                        <button onClick={() => updateQty(item.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors" style={{ minHeight: 0, minWidth: 0 }}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-foreground tabular-nums">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors" style={{ minHeight: 0, minWidth: 0 }}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors" style={{ minHeight: 0 }}>
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {trustBadges.map(({ icon: Icon, label, sub }) => (
                <div key={label} className="rounded-2xl border border-border bg-card p-3 flex flex-col items-center text-center gap-1.5">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[11px] font-semibold text-foreground leading-tight">{label}</span>
                  <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">{sub}</span>
                </div>
              ))}
            </div>

            {/* Recommended Products */}
            <div className="pt-2">
              <h3 className="text-base font-bold text-foreground mb-3">You may also like</h3>
              <div
                className="flex gap-3 overflow-x-auto pb-2"
                style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
              >
                {recommendedProducts.map((p) => {
                  const discPct = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                  return (
                    <div key={p.id} className="flex-shrink-0 w-40 md:w-48 rounded-2xl border border-border bg-card p-2.5 flex flex-col gap-2">
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-secondary/40">
                        <Image src={p.image} alt={p.name} fill className="object-cover" />
                        <span className="absolute top-1.5 left-1.5 rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          -{discPct}%
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">{p.name}</p>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="text-[10px] font-medium text-muted-foreground">{p.rating} ({p.reviews})</span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-bold text-foreground">&#x20C1; {p.price}</span>
                        <span className="text-[10px] text-muted-foreground line-through">&#x20C1; {p.originalPrice}</span>
                      </div>
                      <Button className="w-full h-7 rounded-lg bg-brand-gradient text-white text-[10px] font-semibold" style={{ minHeight: 0 }}>
                        Add to Cart
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RIGHT - Coupon + Order Summary */}
          <div className="lg:col-span-1 space-y-3">

            {/* Coupon Section */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Coupon Code</span>
                </div>
                <button
                  onClick={() => setShowOffersModal(true)}
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  style={{ minHeight: 0 }}
                >
                  <Gift className="h-3.5 w-3.5" />
                  All available offers
                </button>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-bold text-green-700">{appliedCoupon.code}</p>
                    <p className="text-xs text-green-600">{appliedCoupon.desc}</p>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-red-50 transition-colors"
                    style={{ minHeight: 0 }}
                  >
                    <X className="h-3 w-3" />
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value); setCouponError("") }}
                      style={{ minHeight: 0 }}
                      className="flex-1 rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                    <Button
                      onClick={() => applyCoupon()}
                      variant="outline"
                      className="rounded-xl border-primary text-primary hover:bg-primary hover:text-white font-semibold px-4"
                      style={{ minHeight: 0 }}
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError && (
                    <p className="mt-2 text-xs text-destructive">{couponError}</p>
                  )}
                </>
              )}
            </div>

            {/* Mobile toggle for order summary */}
            <button
              className="lg:hidden w-full flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
              onClick={() => setShowOrderSummary(!showOrderSummary)}
              style={{ minHeight: 0 }}
            >
              <span className="text-sm font-semibold text-foreground">Order Summary</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                {showOrderSummary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {/* Order Summary */}
            <div className={`${showOrderSummary ? 'block' : 'hidden'} lg:block`}>
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4 lg:sticky lg:top-24">
                <h2 className="text-base font-bold text-foreground hidden lg:block">Order Summary</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                    <span className="font-medium text-foreground">&#x20C1; {subtotal.toLocaleString()}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>You save</span>
                      <span className="font-semibold">-&#x20C1; {savings.toLocaleString()}</span>
                    </div>
                  )}
                  {appliedCoupon && couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span className="font-semibold">-&#x20C1; {couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  {appliedCoupon?.code === "FREESHIP" && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span className="font-semibold">Free shipping applied</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className={`font-medium ${shipping === 0 ? 'text-green-600' : 'text-foreground'}`}>
                      {shipping === 0 ? "FREE" : `&#x20C1; ${shipping}`}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
                      Add &#x20C1; {(49 - subtotal).toLocaleString()} more for free shipping
                    </p>
                  )}
                </div>

                <div className="border-t border-border pt-3 flex justify-between items-center">
                  <span className="text-base font-bold text-foreground">Total</span>
                  <span className="text-xl font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                </div>

                <Button asChild className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-base hover:opacity-90 transition-opacity">
                  <a href="/checkout">
                    Proceed to Checkout
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>

                <Button asChild variant="outline" className="w-full h-10 rounded-xl border-border text-sm">
                  <a href="/">Continue Shopping</a>
                </Button>

                <div className="pt-2 border-t border-border">
                  <p className="text-[10px] text-center text-muted-foreground mb-2">Secure checkout powered by</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {["Visa", "Mastercard", "Mada", "Apple Pay", "Tamara", "Tabby"].map((method) => (
                      <span key={method} className="rounded-md border border-border bg-secondary/50 px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                        {method}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* All Available Offers Modal */}
      {showOffersModal && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowOffersModal(false)} />
          <div className="relative z-10 w-full max-w-md rounded-t-3xl md:rounded-2xl bg-card p-5 shadow-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">Available Offers</h3>
              <button onClick={() => setShowOffersModal(false)} className="rounded-full p-1.5 hover:bg-secondary transition-colors" style={{ minHeight: 0, minWidth: 0 }}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              {availableCoupons.map((coupon) => (
                <div key={coupon.code} className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary font-mono tracking-wide">{coupon.code}</span>
                      <span className="text-xs font-semibold text-green-600">{coupon.discount}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{coupon.desc}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{coupon.min} &bull; {coupon.expiry}</p>
                  </div>
                  <Button
                    onClick={() => applyCoupon(coupon.code)}
                    className="flex-shrink-0 h-8 rounded-lg bg-brand-gradient text-white text-xs font-semibold px-3"
                    style={{ minHeight: 0 }}
                  >
                    Apply
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile sticky checkout bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 md:hidden bg-card border-t border-border px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-base font-bold text-foreground">&#x20C1; {total.toLocaleString()}</p>
        </div>
        <Button className="flex-1 h-11 rounded-xl bg-brand-gradient text-white font-bold">
          Checkout
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <Footer />
      <BottomNav />
    </div>
  )
}
