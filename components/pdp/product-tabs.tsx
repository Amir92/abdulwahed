"use client"

import { useState } from "react"
import { Star, ThumbsUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Spec {
  label: string
  value: string
}

interface Review {
  name: string
  date: string
  rating: number
  title: string
  body: string
  helpful: number
  verified: boolean
  photos?: string[]
}

interface ProductTabsProps {
  description: string
  specs: Spec[]
  reviews: Review[]
  rating: number
  totalReviews: number
  ratingBreakdown: number[]
}

const tabs = ["Description", "Specifications", "Reviews"] as const
type Tab = (typeof tabs)[number]

export function ProductTabs({
  description,
  specs,
  reviews,
  rating,
  totalReviews,
  ratingBreakdown,
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Description")
  const [showAllSpecs, setShowAllSpecs] = useState(false)

  return (
    <section id="reviews" className="mt-10">
      {/* Tab Headers */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-5 py-3 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
            {tab === "Reviews" && (
              <span className="ml-1.5 text-xs text-muted-foreground">({totalReviews})</span>
            )}
            {activeTab === tab && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-gradient animate-scale-in" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="py-6 animate-fade-in">
        {activeTab === "Description" && (
          <div className="prose prose-sm max-w-none text-foreground">
            <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
              {description}
            </p>
          </div>
        )}

        {activeTab === "Specifications" && (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <tbody>
                {(showAllSpecs ? specs : specs.slice(0, 8)).map((spec, i) => (
                  <tr
                    key={i}
                    className={`${i % 2 === 0 ? "bg-secondary/30" : "bg-card"} transition-colors hover:bg-secondary/50`}
                  >
                    <td className="w-1/3 px-4 py-3 font-medium text-foreground">{spec.label}</td>
                    <td className="px-4 py-3 text-muted-foreground">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {specs.length > 8 && (
              <button
                onClick={() => setShowAllSpecs(!showAllSpecs)}
                className="flex w-full items-center justify-center gap-1 border-t border-border py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary/30"
              >
                {showAllSpecs ? "Show Less" : `Show All ${specs.length} Specs`}
                <ChevronDown className={`h-4 w-4 transition-transform ${showAllSpecs ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        )}

        {activeTab === "Reviews" && (
          <div className="space-y-8">
            {/* Rating Summary */}
            <div className="flex flex-col gap-6 rounded-xl border border-border p-6 md:flex-row md:items-center">
              <div className="text-center md:min-w-[140px]">
                <div className="text-5xl font-bold text-foreground">{rating}</div>
                <div className="mt-1 flex justify-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-muted text-muted"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{totalReviews} reviews</p>
              </div>

              <div className="flex-1 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = ratingBreakdown[5 - star]
                  const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <span className="w-4 text-right text-sm text-muted-foreground">{star}</span>
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      <div className="flex-1 overflow-hidden rounded-full bg-secondary h-2.5">
                        <div
                          className="h-full rounded-full bg-brand-gradient transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-xs text-muted-foreground">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Review List */}
            <div className="space-y-6">
              {reviews.map((review, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border p-5 transition-all duration-300 hover:shadow-md"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                        {review.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{review.name}</span>
                          {review.verified && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                              Verified
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{review.date}</span>
                      </div>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, j) => (
                        <Star
                          key={j}
                          className={`h-3.5 w-3.5 ${
                            j < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "fill-muted text-muted"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <h4 className="mb-1 text-sm font-semibold text-foreground">{review.title}</h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">{review.body}</p>
                  {review.photos && review.photos.length > 0 && (
                    <div className="mt-3 flex gap-2">
                      {review.photos.map((photo, pi) => (
                        <div key={pi} className="h-16 w-16 overflow-hidden rounded-lg border border-border">
                          <img src={photo} alt="Review photo" className="h-full w-full object-cover" crossOrigin="anonymous" />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-4">
                    <button className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Helpful ({review.helpful})
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <Button variant="outline" className="rounded-xl gap-2">
                Load More Reviews
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
