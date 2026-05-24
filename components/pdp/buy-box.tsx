"use client"

import { useState } from "react"
import {
  ShoppingCart,
  Shield,
  RotateCcw,
  Package,
  Check,
  Minus,
  Plus,
  CreditCard,
  BadgeCheck,
  Truck,
  Store,
  MapPin,
  TrendingDown,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAddToCart } from "@/components/cart/use-add-to-cart"
import { Loader2 } from "lucide-react"

type BuyBoxProps = {
  sku: string
  maxQty?: number
  /** When set, overrides the hard-coded demo price card (PDP test API / future v2 PDP). */
  price?: {
    amount: number
    original_amount: number
    currency: string
    tax_label?: string | null
    discount_amount?: number
    discount_percentage?: number
  } | null
}

function formatMoney(amount: number, currency: string): string {
  const formatted = amount.toLocaleString("en-SA", { maximumFractionDigits: 0 })
  if (currency === "SAR") {
    return `\u20c1 ${formatted}`
  }
  return `${formatted} ${currency}`
}

export function BuyBox({ sku, maxQty = 99, price }: BuyBoxProps) {
  const { qty, setQty, pending, addedToCart, error, addToCart } = useAddToCart(sku)

  return (
    <div className="sticky top-28 space-y-4">
      {/* Price Card */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        {/* Price */}
        <div className="mb-1">
          <div className="flex items-baseline gap-2">
            {price ? (
              <>
                <span className="text-3xl font-bold text-foreground">
                  {formatMoney(price.amount, price.currency)}
                </span>
                {price.original_amount > price.amount ? (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatMoney(price.original_amount, price.currency)}
                  </span>
                ) : null}
              </>
            ) : (
              <>
                <span className="text-3xl font-bold text-foreground">&#x20C1; 8,499</span>
                <span className="text-sm text-muted-foreground line-through">&#x20C1; 9,499</span>
              </>
            )}
          </div>
          {price?.discount_amount != null && price.discount_amount > 0 ? (
            <span className="mt-1 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
              Save {formatMoney(price.discount_amount, price.currency)}
              {price.discount_percentage != null ? ` (${price.discount_percentage.toFixed(1)}%)` : ""}
            </span>
          ) : !price ? (
            <span className="mt-1 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
              Save &#x20C1; 1,000 (11%)
            </span>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">
            {price?.tax_label?.trim() || "Inclusive of VAT"}
          </p>
        </div>

        {/* Price History */}
        <div className="mt-3 flex items-center gap-2">
          <TrendingDown className="h-3.5 w-3.5 text-green-600" />
          <p className="text-xs font-semibold text-green-700 dark:text-green-400">Lowest price in 30 days</p>
        </div>

        {/* Social Proof */}
        <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          <span><span className="font-semibold text-foreground">47 people</span> added this to cart today</span>
        </div>

        <hr className="my-4 border-border" />

        {/* Delivery & Pickup - shown directly */}
        <div className="space-y-2.5">
          <div className="flex items-start gap-3 rounded-lg bg-green-50 p-2.5 dark:bg-green-950/30">
            <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-700 dark:text-green-400">FREE Delivery</p>
              <p className="text-xs text-green-600 dark:text-green-500">
                Tomorrow, Feb 17 - Order within <span className="font-bold">2h 45m</span>
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-2.5 dark:bg-blue-950/30">
            <Store className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Store Pickup - Ready in 2 hours</p>
              <p className="text-xs text-blue-600 dark:text-blue-500">Riyadh - Al Olaya Branch</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Deliver to <span className="font-medium text-foreground">Riyadh</span></p>
            <a href="#" className="text-xs font-medium text-primary hover:underline">Change</a>
          </div>
        </div>

        <hr className="my-4 border-border" />

        {/* Stock Urgency */}
        <div className="mb-3 flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
          </div>
          <span className="text-sm font-semibold text-orange-600">Only 2 left in stock</span>
        </div>

        {/* Quantity */}
        <div className="mb-4">
          <p className="mb-2 text-sm font-medium text-foreground">Quantity</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center overflow-hidden rounded-lg border border-border">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] border-x border-border px-3 py-2 text-center text-sm font-medium">
                {qty}
              </span>
              <button
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                className="px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Add to Cart */}
        <Button
          onClick={() => addToCart()}
          disabled={pending || !sku}
          className={`w-full py-6 text-base font-semibold transition-all duration-300 ${
            addedToCart
              ? "bg-green-600 hover:bg-green-700"
              : "bg-brand-gradient hover:opacity-90"
          }`}
        >
          {pending ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Adding…
            </span>
          ) : addedToCart ? (
            <span className="flex items-center gap-2">
              <Check className="h-5 w-5" /> Added to Cart
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" /> Add to Cart
            </span>
          )}
        </Button>
        {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
      </div>

      {/* Payment Options - Tabby, Tamara & more */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-foreground">Payment Options</h3>
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
            <div className="flex h-7 w-14 items-center justify-center rounded bg-[#3CFFD0] px-1">
              <span className="text-xs font-bold text-black">tabby</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                4 payments of{" "}
                <span className="font-bold">
                  {price
                    ? formatMoney(price.amount / 4, price.currency)
                    : "\u20c1 2,124.75"}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">No interest. No fees.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
            <div className="flex h-7 w-14 items-center justify-center rounded bg-[#FF6B4A] px-1">
              <span className="text-xs font-bold text-white">tamara</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Split in <span className="font-bold">3 payments</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {price
                  ? `${formatMoney(price.amount / 3, price.currency)} / month. 0% interest.`
                  : "\u20c1 2,833 / month. 0% interest."}
              </p>
            </div>
          </div>
          <hr className="border-border" />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <p className="text-xs text-muted-foreground">Also accepted:</p>
            <div className="flex items-center gap-2">
              <div className="flex h-6 items-center rounded border border-border bg-card px-1.5">
                <span className="text-[10px] font-bold text-[#1A1F71]">VISA</span>
              </div>
              <div className="flex h-6 items-center rounded border border-border bg-card px-1.5">
                <span className="text-[10px] font-bold text-[#EB001B]">MC</span>
              </div>
              <div className="flex h-6 items-center rounded border border-border bg-card px-1.5">
                <span className="text-[10px] font-bold text-foreground">mada</span>
              </div>
              <div className="flex h-6 items-center rounded border border-border bg-card px-1.5">
                <CreditCard className="h-3 w-3 text-muted-foreground" />
                <span className="ml-1 text-[10px] font-bold text-foreground">Apple Pay</span>
              </div>
              <div className="flex h-6 items-center rounded border border-border bg-card px-1.5">
                <span className="text-[10px] font-bold text-foreground">STC Pay</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Authorized Distributor Banner */}
      <div className="overflow-hidden rounded-xl border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-transparent p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
            <BadgeCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Authorized Canon Distributor</p>
            <p className="text-xs text-muted-foreground">Official Canon partner in Saudi Arabia</p>
          </div>
        </div>
      </div>



      {/* Warranty & Policies */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-foreground">Protection & Policies</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-lg bg-primary/5 p-3">
            <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">3-Year Official Canon Warranty</p>
              <p className="text-xs text-muted-foreground">Extended warranty as authorized distributor</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">14-Day Easy Return</p>
              <p className="text-xs text-muted-foreground">Free returns for change of mind</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">100% Genuine Product</p>
              <p className="text-xs text-muted-foreground">Directly from Canon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
