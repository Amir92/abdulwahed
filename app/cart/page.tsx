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

const trustBadges = [
  { icon: Truck, label: "Free Delivery", sub: "Orders over SAR 49" },
  { icon: ShieldCheck, label: "Secure Payment", sub: "100% protected" },
  { icon: RotateCcw, label: "Easy Returns", sub: "30-day policy" },
]

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(initialCart)
  const [couponCode, setCouponCode] = useState("")
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState("")
  const [showOrderSummary, setShowOrderSummary] = useState(false)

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
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0
  const shipping = subtotal >= 49 ? 0 : 29
  const total = subtotal - discount + shipping

  const applyCoupon = () => {
    if (couponCode.toUpperCase() === "EID10") {
      setCouponApplied(true)
      setCouponError("")
    } else {
      setCouponApplied(false)
      setCouponError("Invalid coupon code. Try EID10.")
    }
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
        {/* Page Title */}
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-foreground">Cart ({items.length} items)</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT - Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => {
              const discount = item.originalPrice
                ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                : 0

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-3 md:p-4 flex gap-3 md:gap-4"
                >
                  {/* Image */}
                  <div className="relative h-24 w-24 md:h-32 md:w-32 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                    {item.badge && (
                      <span className="absolute top-1 left-1 rounded-md bg-brand-gradient px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Details */}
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

                    {/* Price row */}
                    <div className="flex items-baseline gap-2 mt-auto">
                      <span className="text-base md:text-lg font-bold text-foreground">
                        SAR {(item.price * item.qty).toLocaleString()}
                      </span>
                      {item.originalPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          SAR {(item.originalPrice * item.qty).toLocaleString()}
                        </span>
                      )}
                      {discount > 0 && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                          -{discount}%
                        </span>
                      )}
                    </div>

                    {/* Actions row */}
                    <div className="flex items-center justify-between mt-1">
                      {/* Qty */}
                      <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/50 p-1">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors"
                          style={{ minHeight: 0, minWidth: 0 }}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-foreground tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors"
                          style={{ minHeight: 0, minWidth: 0 }}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors"
                        style={{ minHeight: 0 }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Coupon Code */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <Tag className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">Have a coupon code?</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code (try EID10)"
                  value={couponCode}
                  onChange={(e) => { setCouponCode(e.target.value); setCouponError("") }}
                  style={{ minHeight: 0 }}
                  className="flex-1 rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
                <Button
                  onClick={applyCoupon}
                  variant="outline"
                  className="rounded-xl border-primary text-primary hover:bg-primary hover:text-white font-semibold px-4"
                  style={{ minHeight: 0 }}
                >
                  Apply
                </Button>
              </div>
              {couponApplied && (
                <p className="mt-2 text-xs font-medium text-green-600">
                  Coupon applied! You save SAR {discount.toLocaleString()}.
                </p>
              )}
              {couponError && (
                <p className="mt-2 text-xs text-destructive">{couponError}</p>
              )}
            </div>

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
          </div>

          {/* RIGHT - Order Summary (desktop always visible, mobile collapsible) */}
          <div className="lg:col-span-1">
            {/* Mobile toggle */}
            <button
              className="lg:hidden w-full flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 mb-3"
              onClick={() => setShowOrderSummary(!showOrderSummary)}
              style={{ minHeight: 0 }}
            >
              <span className="text-sm font-semibold text-foreground">Order Summary</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">SAR {total.toLocaleString()}</span>
                {showOrderSummary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            <div className={`${showOrderSummary ? 'block' : 'hidden'} lg:block`}>
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4 lg:sticky lg:top-24">
                <h2 className="text-base font-bold text-foreground hidden lg:block">Order Summary</h2>

                {/* Line items */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                    <span className="font-medium text-foreground">SAR {subtotal.toLocaleString()}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>You save</span>
                      <span className="font-semibold">-SAR {savings.toLocaleString()}</span>
                    </div>
                  )}
                  {couponApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon (EID10)</span>
                      <span className="font-semibold">-SAR {discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className={`font-medium ${shipping === 0 ? 'text-green-600' : 'text-foreground'}`}>
                      {shipping === 0 ? "FREE" : `SAR ${shipping}`}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
                      Add SAR {(49 - subtotal).toLocaleString()} more for free shipping
                    </p>
                  )}
                </div>

                <div className="border-t border-border pt-3 flex justify-between items-center">
                  <span className="text-base font-bold text-foreground">Total</span>
                  <span className="text-xl font-bold text-foreground">SAR {total.toLocaleString()}</span>
                </div>

                <Button className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-base hover:opacity-90 transition-opacity">
                  Proceed to Checkout
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>

                <Button asChild variant="outline" className="w-full h-10 rounded-xl border-border text-sm">
                  <a href="/">Continue Shopping</a>
                </Button>

                {/* Payment methods */}
                <div className="pt-2 border-t border-border">
                  <p className="text-[10px] text-center text-muted-foreground mb-2">Secure checkout powered by</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {["Visa", "Mastercard", "Mada", "Apple Pay", "Tamara", "Tabby"].map((method) => (
                      <span
                        key={method}
                        className="rounded-md border border-border bg-secondary/50 px-2 py-1 text-[10px] font-semibold text-muted-foreground"
                      >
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

      {/* Mobile sticky checkout bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 md:hidden bg-card border-t border-border px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-base font-bold text-foreground">SAR {total.toLocaleString()}</p>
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
