"use client"

import { useState } from "react"
import { Check, X, Star, ChevronDown } from "lucide-react"

const lenses = [
  {
    name: "Canon RF 24-70mm F2.8L IS USM",
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=200&h=200&fit=crop",
    price: 8499,
    rating: 4.9,
    reviews: 234,
    current: true,
    specs: {
      "Focal Length": "24-70mm",
      "Max Aperture": "f/2.8",
      "Image Stabilization": "5 stops (8 with IBIS)",
      "Autofocus Motor": "Nano USM",
      "Filter Size": "82mm",
      "Weight": "900g",
      "Weather Sealed": true,
      "Control Ring": true,
      "Min Focus Distance": "0.21m",
      "Diaphragm Blades": "9 (circular)",
      "Fluorine Coating": true,
      "Best For": "Weddings, portraits, events",
    },
  },
  {
    name: "Canon RF 24-105mm F4L IS USM",
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=200&h=200&fit=crop",
    price: 4999,
    rating: 4.7,
    reviews: 312,
    current: false,
    specs: {
      "Focal Length": "24-105mm",
      "Max Aperture": "f/4",
      "Image Stabilization": "5 stops (8 with IBIS)",
      "Autofocus Motor": "Nano USM",
      "Filter Size": "77mm",
      "Weight": "700g",
      "Weather Sealed": true,
      "Control Ring": true,
      "Min Focus Distance": "0.45m",
      "Diaphragm Blades": "9 (circular)",
      "Fluorine Coating": true,
      "Best For": "Travel, all-purpose",
    },
  },
  {
    name: "Canon RF 28-70mm F2L USM",
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&h=200&fit=crop",
    price: 12999,
    rating: 4.8,
    reviews: 87,
    current: false,
    specs: {
      "Focal Length": "28-70mm",
      "Max Aperture": "f/2",
      "Image Stabilization": "None (IBIS only)",
      "Autofocus Motor": "Nano USM",
      "Filter Size": "95mm",
      "Weight": "1430g",
      "Weather Sealed": true,
      "Control Ring": true,
      "Min Focus Distance": "0.39m",
      "Diaphragm Blades": "9 (circular)",
      "Fluorine Coating": true,
      "Best For": "Low-light, cinematic",
    },
  },
]

const specKeys = Object.keys(lenses[0].specs)

export function ComparisonTable() {
  const [showAll, setShowAll] = useState(false)
  const displayedSpecs = showAll ? specKeys : specKeys.slice(0, 7)

  const renderValue = (value: string | boolean) => {
    if (typeof value === "boolean") {
      return value ? (
        <Check className="mx-auto h-4 w-4 text-green-600" />
      ) : (
        <X className="mx-auto h-4 w-4 text-red-400" />
      )
    }
    return <span className="text-sm text-foreground">{value}</span>
  }

  return (
    <section className="mt-12">
      <h2 className="mb-2 text-xl font-bold text-foreground">Compare Similar Lenses</h2>
      <p className="mb-6 text-sm text-muted-foreground">
        Side-by-side comparison to help you choose the right lens
      </p>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px]">
          {/* Header with product cards */}
          <thead>
            <tr className="border-b border-border">
              <th className="w-[180px] bg-secondary/30 p-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Feature
              </th>
              {lenses.map((lens, i) => (
                <th
                  key={i}
                  className={`p-4 text-center ${
                    lens.current ? "bg-primary/5" : "bg-card"
                  }`}
                >
                  {lens.current && (
                    <span className="mb-2 inline-block rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      Current Product
                    </span>
                  )}
                  <div className="mx-auto mb-2 h-16 w-16 overflow-hidden rounded-lg bg-white">
                    <img
                      src={lens.image}
                      alt={lens.name}
                      className="h-full w-full object-contain p-1"
                      crossOrigin="anonymous"
                    />
                  </div>
                  <p className="text-xs font-semibold text-foreground leading-relaxed">
                    {lens.name}
                  </p>
                  <p className="mt-1 text-base font-bold text-foreground">
                    &#x20C1; {lens.price.toLocaleString()}
                  </p>
                  <div className="mt-1 flex items-center justify-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium text-foreground">{lens.rating}</span>
                    <span className="text-xs text-muted-foreground">({lens.reviews})</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* Spec Rows */}
          <tbody>
            {displayedSpecs.map((key, i) => (
              <tr
                key={key}
                className={`border-b border-border ${i % 2 === 0 ? "bg-secondary/20" : "bg-card"}`}
              >
                <td className="px-4 py-3 text-sm font-medium text-foreground">{key}</td>
                {lenses.map((lens, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 text-center ${lens.current ? "bg-primary/5" : ""}`}
                  >
                    {renderValue(lens.specs[key as keyof typeof lens.specs])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {specKeys.length > 7 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex w-full items-center justify-center gap-1 border-t border-border py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary/30"
          >
            {showAll ? "Show Less" : `Show All ${specKeys.length} Specs`}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
    </section>
  )
}
