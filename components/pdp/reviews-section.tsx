"use client"

import { Star, ThumbsUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"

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

interface ReviewsSectionProps {
  reviews: Review[]
  rating: number
  totalReviews: number
  ratingBreakdown: number[]
}

export function ReviewsSection({ reviews, rating, totalReviews, ratingBreakdown }: ReviewsSectionProps) {
  return (
    <section id="reviews" className="mt-12">
      <h2 className="text-xl font-bold text-foreground mb-6">Customer Reviews</h2>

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
    </section>
  )
}
