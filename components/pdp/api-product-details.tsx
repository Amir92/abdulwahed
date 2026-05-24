"use client"

import {
  Star,
  Check,
  ChevronDown,
  ChevronUp,
  Gift,
  Percent,
  Landmark,
  Plus,
  Copy,
  Clock,
  Tag,
} from "lucide-react"
import { useState, useEffect, useMemo } from "react"
import type { ApiOfferRow, ApiProductDetailsView, ApiTrustPill } from "@/lib/pdp/api-pdp-types"

function OfferCountdown({ expiresAt }: { expiresAt: string }) {
  const end = useMemo(() => new Date(expiresAt).getTime(), [expiresAt])
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const now = Date.now()
  let ms = end - now
  if (!Number.isFinite(ms) || ms < 0) ms = 0
  const secs = Math.floor(ms / 1000) % 60
  const mins = Math.floor(ms / 60000) % 60
  const hours = Math.floor(ms / 3600000) % 24
  const days = Math.floor(ms / 86400000)
  return (
    <p className="text-xs font-medium text-red-600 dark:text-red-400">
      Expires in {days}d {String(hours).padStart(2, "0")}h {String(mins).padStart(2, "0")}m {String(secs).padStart(2, "0")}s
    </p>
  )
}

function OfferIcon({ name }: { name?: string | null }) {
  const n = (name ?? "").toLowerCase()
  const className = "mt-0.5 h-5 w-5 flex-shrink-0"
  if (n.includes("gift")) return <Gift className={className} />
  if (n.includes("percent") || n === "%") return <Percent className={className} />
  if (n.includes("bank")) return <Landmark className={className} />
  if (n.includes("plus")) return <Plus className={className} />
  return <Tag className={className} />
}

function ApiOfferCard({ row }: { row: ApiOfferRow }) {
  const [copied, setCopied] = useState(false)
  const bg = row.style?.background_color
  const fg = row.style?.text_color
  const border = row.style?.border_color
  const showCopy = row.copyEnabled && row.couponCode
  const handleCopy = () => {
    if (!row.couponCode) return
    void navigator.clipboard.writeText(row.couponCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div
      className="flex items-start gap-3 rounded-lg border p-3 dark:border-opacity-40"
      style={{
        backgroundColor: bg ?? undefined,
        borderColor: border ?? undefined,
        color: fg ?? undefined,
      }}
    >
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm dark:bg-black/40">
        <OfferIcon name={row.iconName} />
      </div>
      <div className="min-w-0 flex-1">
        {row.title ? (
          <p className="text-sm font-medium" style={{ color: fg ?? undefined }}>
            {row.title}
          </p>
        ) : null}
        {row.body ? <p className="mt-1 text-xs opacity-90">{row.body}</p> : null}
        {row.expiresAt ? (
          <div className="mt-1 flex items-center gap-2">
            <Clock className="h-3 w-3" />
            <OfferCountdown expiresAt={row.expiresAt} />
          </div>
        ) : null}
      </div>
      {showCopy ? (
        <button
          type="button"
          onClick={handleCopy}
          className="flex flex-shrink-0 items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-all hover:bg-primary/20"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> Copy
            </>
          )}
        </button>
      ) : null}
    </div>
  )
}

function TrustPill({ pill }: { pill: ApiTrustPill }) {
  const bg = pill.style?.background_color
  const fg = pill.style?.text_color
  const border = pill.style?.border_color
  return (
    <div
      className="flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5"
      style={{
        backgroundColor: bg ?? undefined,
        color: fg ?? undefined,
        borderColor: border ?? undefined,
      }}
    >
      <span className="truncate text-xs font-semibold">{pill.title}</span>
    </div>
  )
}

export function ApiProductDetails({ view }: { view: ApiProductDetailsView }) {
  const [showAllSpecs, setShowAllSpecs] = useState(false)
  const specs = view.miniSpecs
  const fullStars = view.rating != null ? Math.min(5, Math.round(view.rating.average)) : 0

  return (
    <div className="space-y-5 py-1">
      <div>
        <h1 className="text-balance text-xl font-bold leading-snug text-foreground lg:text-2xl">{view.productName}</h1>
        {view.skuLine ? (
          <p className="mt-1 text-xs text-muted-foreground">{view.skuLine}</p>
        ) : null}
      </div>

      {view.rating ? (
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < fullStars ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"
                }`}
              />
            ))}
          </div>
          <a href="#reviews" className="text-sm text-primary hover:underline">
            {view.rating.average.toFixed(1)}
            {view.rating.count != null ? ` (${view.rating.count} ratings)` : ""}
          </a>
          {view.rating.boughtRecent ? (
            <>
              <span className="text-muted-foreground">|</span>
              <span className="text-sm text-muted-foreground">{view.rating.boughtRecent}</span>
            </>
          ) : null}
        </div>
      ) : null}

      {view.trustPills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {view.trustPills.map((p, i) => (
            <TrustPill key={i} pill={p} />
          ))}
        </div>
      ) : null}

      {view.offers.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">Available Offers</h3>
          <div className="space-y-2.5">
            {view.offers.map((o) => (
              <ApiOfferCard key={o.id} row={o} />
            ))}
          </div>
        </div>
      ) : null}

      {view.keyFeatures ? (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">{view.keyFeatures.title}</h3>
            {view.keyFeatures.ctaLabel ? (
              <a href={view.keyFeatures.ctaHref} className="text-xs font-semibold text-primary hover:underline">
                {view.keyFeatures.ctaLabel}
              </a>
            ) : null}
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {view.keyFeatures.items.map((h, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {view.compatibilityChips ? (
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
            {view.compatibilityChips.sectionTitle}
          </h3>
          <div className="flex flex-wrap gap-2">
            {view.compatibilityChips.models.map((model, i) => (
              <span
                key={i}
                className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground"
              >
                {model}
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            {view.compatibilityChips.subtitle ? (
              <p className="text-xs text-muted-foreground">{view.compatibilityChips.subtitle}</p>
            ) : (
              <span />
            )}
            <a
              href={view.compatibilityChips.moreHref}
              className="text-xs font-semibold text-primary hover:underline"
            >
              {view.compatibilityChips.moreLabel}
            </a>
          </div>
        </div>
      ) : null}

      {specs.length > 0 ? (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Specifications</h3>
            <a href="#specifications" className="text-xs font-semibold text-primary hover:underline">
              View all technical specs
            </a>
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            {specs.slice(0, showAllSpecs ? specs.length : 7).map((spec, i) => (
              <div key={i} className={`flex text-sm ${i % 2 === 0 ? "bg-secondary/40" : "bg-card"}`}>
                <span className="w-[40%] flex-shrink-0 px-4 py-3 font-medium text-foreground">{spec.label}</span>
                <span className="px-4 py-3 text-muted-foreground">{spec.value}</span>
              </div>
            ))}
          </div>
          {specs.length > 7 ? (
            <button
              type="button"
              onClick={() => setShowAllSpecs(!showAllSpecs)}
              className="mt-3 flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              {showAllSpecs ? "Show Less" : `Show All ${specs.length} Specifications`}
              {showAllSpecs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
