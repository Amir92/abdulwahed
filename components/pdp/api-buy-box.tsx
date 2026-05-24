"use client"

import {
  ShoppingCart,
  Check,
  Minus,
  Plus,
  CreditCard,
  BadgeCheck,
  Truck,
  Store,
} from "lucide-react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAddToCart } from "@/components/cart/use-add-to-cart"
import type { ApiBuyBoxView, ApiPaymentRow } from "@/lib/pdp/api-pdp-types"

function formatMoney(amount: number, currency: string): string {
  const formatted = amount.toLocaleString("en-SA", { maximumFractionDigits: 0 })
  if (currency === "SAR") {
    return `\u20c1 ${formatted}`
  }
  return `${formatted} ${currency}`
}

function labelWithAmount(row: ApiPaymentRow, price: ApiBuyBoxView["price"]): string {
  const raw = row.label ?? ""
  if (!raw.includes("{amount}")) return raw
  if (!price) return raw.replace(/\{amount\}/g, "—")
  const cur = price.currency || "SAR"
  const n = row.name.toLowerCase()
  const amt = n.includes("tamara")
    ? formatMoney(price.amount / 3, cur)
    : formatMoney(price.amount / 4, cur)
  return raw.replace(/\{amount\}/g, amt)
}

function descriptionWithAmount(row: ApiPaymentRow, price: ApiBuyBoxView["price"]): string {
  const raw = row.description ?? ""
  if (!raw) return ""
  if (!price) return raw.replace(/\{amount\}/g, "—")
  const cur = price.currency || "SAR"
  const n = row.name.toLowerCase()
  const amt = n.includes("tamara")
    ? formatMoney(price.amount / 3, cur)
    : formatMoney(price.amount / 4, cur)
  return raw.replace(/\{amount\}/g, amt)
}

export function ApiBuyBox({ view, maxQty = 99 }: { view: ApiBuyBoxView; maxQty?: number }) {
  const { sku, price, fulfillment, payment, trustBanner } = view
  const { qty, setQty, pending, addedToCart, error, addToCart } = useAddToCart(sku)

  const showPayment =
    payment != null && (payment.featured.length > 0 || payment.secondary.length > 0)

  return (
    <div className="sticky top-28 space-y-4">
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        {price ? (
          <div className="mb-1">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-foreground">{formatMoney(price.amount, price.currency)}</span>
              {price.original_amount > price.amount ? (
                <span className="text-sm text-muted-foreground line-through">
                  {formatMoney(price.original_amount, price.currency)}
                </span>
              ) : null}
            </div>
            {price.discount_amount != null && price.discount_amount > 0 ? (
              <span className="mt-1 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
                Save {formatMoney(price.discount_amount, price.currency)}
                {price.discount_percentage != null
                  ? ` (${price.discount_percentage.toFixed(1)}%)`
                  : ""}
              </span>
            ) : null}
            {price.tax_label?.trim() ? (
              <p className="mt-1 text-xs text-muted-foreground">{price.tax_label.trim()}</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Price not available from API.</p>
        )}

        {fulfillment.length > 0 ? (
          <>
            <hr className="my-4 border-border" />
            <div className="space-y-2.5">
              {fulfillment.map((row, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 rounded-lg p-2.5 ${
                    i % 2 === 0 ? "bg-green-50 dark:bg-green-950/30" : "bg-blue-50 dark:bg-blue-950/30"
                  }`}
                >
                  {i % 2 === 0 ? (
                    <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                  ) : (
                    <Store className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                  )}
                  <div className="flex-1">
                    <p
                      className={`text-sm font-medium ${
                        i % 2 === 0
                          ? "text-green-700 dark:text-green-400"
                          : "text-blue-700 dark:text-blue-400"
                      }`}
                    >
                      {row.title}
                    </p>
                    {row.subtitle ? (
                      <p
                        className={`text-xs ${
                          i % 2 === 0 ? "text-green-600 dark:text-green-500" : "text-blue-600 dark:text-blue-500"
                        }`}
                      >
                        {row.subtitle}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}

        <hr className="my-4 border-border" />

        <div className="mb-4">
          <p className="mb-2 text-sm font-medium text-foreground">Quantity</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center overflow-hidden rounded-lg border border-border">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] border-x border-border px-3 py-2 text-center text-sm font-medium">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                className="px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => addToCart()}
          disabled={pending || !sku}
          className={`w-full py-6 text-base font-semibold transition-all duration-300 ${
            addedToCart ? "bg-green-600 hover:bg-green-700" : "bg-brand-gradient hover:opacity-90"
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

      {showPayment ? (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-foreground">{payment!.title}</h3>
          <div className="space-y-2.5">
            {payment!.featured.map((row) => (
              <div
                key={row.name}
                className="flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3"
              >
                <div
                  className="flex h-7 min-w-[3.5rem] items-center justify-center rounded px-1"
                  style={{ backgroundColor: row.color ?? "#eee" }}
                >
                  <span className="text-[10px] font-bold text-white mix-blend-difference">{row.name}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{labelWithAmount(row, price)}</p>
                  {descriptionWithAmount(row, price) ? (
                    <p className="text-xs text-muted-foreground">{descriptionWithAmount(row, price)}</p>
                  ) : null}
                </div>
              </div>
            ))}
            {payment!.secondary.length > 0 ? (
              <>
                <hr className="border-border" />
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <p className="text-xs text-muted-foreground">Also accepted:</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {payment!.secondary.map((row) => (
                      <div
                        key={row.name}
                        className="flex h-6 items-center rounded border border-border bg-card px-1.5"
                      >
                        {row.name === "Apple Pay" ? (
                          <CreditCard className="h-3 w-3 text-muted-foreground" />
                        ) : null}
                        <span className="ml-1 text-[10px] font-bold text-foreground">{row.label || row.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {trustBanner ? (
        <div className="overflow-hidden rounded-xl border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-transparent p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <BadgeCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{trustBanner.title}</p>
              {trustBanner.subtitle ? (
                <p className="text-xs text-muted-foreground">{trustBanner.subtitle}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
