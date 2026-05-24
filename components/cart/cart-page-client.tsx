"use client"

import { useEffect, useState, useTransition } from "react"
import { useSearchParams } from "next/navigation"

import { useRouter } from "@/i18n/navigation"
import {
  applyCouponAction,
  removeCartItemAction,
  removeCouponAction,
  updateCartItemAction,
} from "@/app/actions/cart"
import { useCartSession } from "@/components/cart/cart-session-provider"
import type { CartViewModel } from "@/lib/cart/types"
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

/** TODO(api): Show when available-offers endpoint exists (list coupons/promos for cart). */
const SHOW_AVAILABLE_OFFERS = false

type CartPageClientProps = {
  initialCart: CartViewModel | null
  errorCode?: string
  paymentFailed?: boolean
  paymentCancelled?: boolean
  paymentFailureReason?: string
}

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

export function CartPageClient({
  initialCart,
  errorCode,
  paymentFailed = false,
  paymentCancelled = false,
  paymentFailureReason,
}: CartPageClientProps) {
  const router = useRouter()
  const { setCartCount } = useCartSession()
  const [pending, startTransition] = useTransition()
  const [items, setItems] = useState(initialCart?.items ?? [])
  const [cartMeta, setCartMeta] = useState(initialCart)
  const [couponCode, setCouponCode] = useState(initialCart?.couponCode ?? "")
  const [confirmedCouponCode, setConfirmedCouponCode] = useState<string | null>(
    initialCart?.couponCode ?? null
  )
  const [couponError, setCouponError] = useState("")
  const [couponPending, startCouponTransition] = useTransition()
  const [showOrderSummary, setShowOrderSummary] = useState(false)
  const [showOffersModal, setShowOffersModal] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (initialCart) {
      setItems(initialCart.items)
      setCartMeta(initialCart)
      setCouponCode(initialCart.couponCode ?? "")
      setConfirmedCouponCode(initialCart.couponCode ?? null)
    }
  }, [initialCart])

  const updateQty = (itemId: number | string, delta: number) => {
    const item = items.find((i) => i.itemId === itemId)
    if (!item) return
    const nextQty = Math.max(1, item.qty + delta)
    setActionError(null)
    startTransition(async () => {
      const res = await updateCartItemAction(itemId, nextQty)
      if (res.ok) {
        setItems(res.cart.items)
        setCartMeta(res.cart)
        setCartCount(res.itemCount)
        router.refresh()
      } else {
        setActionError(res.code)
      }
    })
  }

  const removeItem = (itemId: number | string) => {
    setActionError(null)
    startTransition(async () => {
      const res = await removeCartItemAction(itemId)
      if (res.ok) {
        setItems(res.cart.items)
        setCartMeta(res.cart)
        setCartCount(res.itemCount)
        router.refresh()
      } else {
        setActionError(res.code)
      }
    })
  }

  const subtotal =
    cartMeta?.subtotal ?? items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const savings = items.reduce(
    (sum, item) => sum + ((item.originalPrice ?? item.price) - item.price) * item.qty,
    0
  )
  const appliedCouponCode = cartMeta?.couponCode ?? confirmedCouponCode
  const couponDiscount = cartMeta?.couponDiscount ?? 0
  const shipping =
    cartMeta?.shippingAmount != null
      ? cartMeta.shippingAmount
      : subtotal >= 49
        ? 0
        : 29
  const total = cartMeta?.grandTotal ?? Math.max(0, subtotal - couponDiscount + shipping)

  const syncCartFromResult = (res: {
    ok: true
    cart: CartViewModel
    itemCount: number
    message?: string
  }) => {
    setItems(res.cart.items)
    setCartMeta(res.cart)
    setCouponCode(res.cart.couponCode ?? "")
    if (res.cart.couponCode) setConfirmedCouponCode(res.cart.couponCode)
    setCartCount(res.itemCount)
  }

  const applyCoupon = (code?: string) => {
    const c = (code ?? couponCode).trim()
    if (!c) {
      setCouponError("Enter a coupon code.")
      return
    }
    setCouponError("")
    startCouponTransition(async () => {
      const res = await applyCouponAction(c)
      if (res.ok) {
        syncCartFromResult(res)
        const code = res.cart.couponCode ?? c.toUpperCase()
        setConfirmedCouponCode(code)
        setCouponCode(code)
        return
      }
      setConfirmedCouponCode(null)
      setCouponError(res.message ?? res.code)
    })
  }

  const removeCoupon = () => {
    setCouponError("")
    startCouponTransition(async () => {
      const res = await removeCouponAction()
      if (res.ok) {
        syncCartFromResult(res)
        setCouponCode("")
        setConfirmedCouponCode(null)
        return
      }
      setCouponError(res.message ?? res.code)
    })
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
            {errorCode === "NO_QUOTE"
              ? "Add products from the store to see them here."
              : "Looks like you haven't added anything yet. Start shopping to fill it up!"}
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

        {paymentCancelled ? (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">
            Payment was cancelled. Your cart has been restored — you can try checkout again.
          </p>
        ) : null}

        {paymentFailed ? (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">
            Payment was not completed. Your cart has been restored — you can try checkout again.
            {paymentFailureReason ? (
              <>
                {" "}
                <span className="block mt-1 font-medium">{paymentFailureReason}</span>
              </>
            ) : null}
          </p>
        ) : null}

        {(actionError || errorCode) && (
          <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {actionError ?? errorCode}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* LEFT - Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => {
              const discountPct = item.originalPrice
                ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                : 0
              return (
                <div key={String(item.itemId)} className="rounded-2xl border border-border bg-card p-3 md:p-4 flex gap-3 md:gap-4">
                  <div className="relative h-24 w-24 md:h-32 md:w-32 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                    <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                    {item.productUrl ? (
                      <a href={item.productUrl} className="text-sm md:text-base font-semibold text-foreground line-clamp-2 leading-snug hover:text-primary">
                        {item.name}
                      </a>
                    ) : (
                      <h3 className="text-sm md:text-base font-semibold text-foreground line-clamp-2 leading-snug">
                        {item.name}
                      </h3>
                    )}
                    {item.brandName && (
                      <span className="text-xs text-muted-foreground">{item.brandName}</span>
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
                        <button disabled={pending} onClick={() => updateQty(item.itemId, -1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors disabled:opacity-40" style={{ minHeight: 0, minWidth: 0 }}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-foreground tabular-nums">{item.qty}</span>
                        <button disabled={pending} onClick={() => updateQty(item.itemId, 1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-card transition-colors disabled:opacity-40" style={{ minHeight: 0, minWidth: 0 }}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button disabled={pending} onClick={() => removeItem(item.itemId)} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors" style={{ minHeight: 0 }}>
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
                  type="button"
                  onClick={() => setShowOffersModal(true)}
                  className={`flex items-center gap-1 text-xs font-medium text-primary hover:underline ${SHOW_AVAILABLE_OFFERS ? "" : "hidden"}`}
                  style={{ minHeight: 0 }}
                  aria-hidden={!SHOW_AVAILABLE_OFFERS}
                  tabIndex={SHOW_AVAILABLE_OFFERS ? 0 : -1}
                >
                  <Gift className="h-3.5 w-3.5" />
                  All available offers
                </button>
              </div>

              {appliedCouponCode ? (
                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-bold text-green-700">{appliedCouponCode}</p>
                    {couponDiscount > 0 ? (
                      <p className="text-xs text-green-600">
                        You save &#x20C1; {couponDiscount.toLocaleString()}
                      </p>
                    ) : (
                      <p className="text-xs text-green-600">Coupon applied</p>
                    )}
                  </div>
                  <button
                    onClick={removeCoupon}
                    disabled={couponPending}
                    className="flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-red-50 transition-colors disabled:opacity-50"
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
                      onChange={(e) => {
                        setCouponCode(e.target.value)
                        setCouponError("")
                      }}
                      disabled={couponPending}
                      style={{ minHeight: 0 }}
                      className="flex-1 rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:opacity-50"
                    />
                    <Button
                      onClick={() => applyCoupon()}
                      disabled={couponPending}
                      variant="outline"
                      className="rounded-xl border-primary text-primary hover:bg-primary hover:text-white font-semibold px-4"
                      style={{ minHeight: 0 }}
                    >
                      {couponPending ? "…" : "Apply"}
                    </Button>
                  </div>
                  {couponError ? (
                    <p className="mt-2 text-xs text-destructive">{couponError}</p>
                  ) : null}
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
                      <span>Item savings</span>
                      <span className="font-semibold">-&#x20C1; {savings.toLocaleString()}</span>
                    </div>
                  )}
                  {appliedCouponCode && couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCouponCode})</span>
                      <span className="font-semibold">-&#x20C1; {couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  {appliedCouponCode && couponDiscount === 0 && shipping === 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCouponCode})</span>
                      <span className="font-semibold">Discount applied</span>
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

      {/* TODO(api): Available offers modal — enable when SHOW_AVAILABLE_OFFERS is true */}
      {showOffersModal && SHOW_AVAILABLE_OFFERS ? (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowOffersModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-t-3xl md:rounded-2xl bg-card p-5 shadow-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">Available Offers</h3>
              <button
                type="button"
                onClick={() => setShowOffersModal(false)}
                className="rounded-full p-1.5 hover:bg-secondary transition-colors"
                style={{ minHeight: 0, minWidth: 0 }}
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground">
              Offer list will appear here once the promotions API is connected.
            </p>
          </div>
        </div>
      ) : null}

      {/* Mobile sticky checkout bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 md:hidden bg-card border-t border-border px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-base font-bold text-foreground">&#x20C1; {total.toLocaleString()}</p>
        </div>
        <Button asChild className="flex-1 h-11 rounded-xl bg-brand-gradient text-white font-bold">
          <a href="/checkout">
            Checkout
            <ChevronRight className="ml-1 h-4 w-4" />
          </a>
        </Button>
      </div>

      <Footer />
      <BottomNav />
    </div>
  )
}
