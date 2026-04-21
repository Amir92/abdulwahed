"use client"

import { ArrowRight, Zap, Weight, Ruler } from "lucide-react"

const comparisons = [
  {
    name: "Canon RF 24-105mm F4L IS USM",
    price: "&#x20C1; 5,199",
    differences: [
      { icon: Zap, label: "Slower aperture (f/4 vs f/2.8)", favor: "current" },
      { icon: Weight, label: "Lighter (700g vs 900g)", favor: "other" },
      { icon: Ruler, label: "Longer zoom range (24-105mm)", favor: "other" },
    ],
    verdict: "Best for: versatile all-in-one on a budget",
  },
  {
    name: "Canon RF 28-70mm F2L USM",
    price: "&#x20C1; 13,499",
    differences: [
      { icon: Zap, label: "Faster aperture (f/2 vs f/2.8)", favor: "other" },
      { icon: Weight, label: "Much heavier (1,430g vs 900g)", favor: "current" },
      { icon: Ruler, label: "No image stabilization", favor: "current" },
    ],
    verdict: "Best for: maximum low-light performance",
  },
]

export function LensVsLens() {
  return (
    <section className="py-10 border-t border-border">
      <h2 className="mb-2 text-xl font-bold text-foreground">Not sure? Compare alternatives</h2>
      <p className="mb-6 text-sm text-muted-foreground">See how the RF 24-70mm F2.8L stacks up</p>
      <div className="grid gap-4 md:grid-cols-2">
        {comparisons.map((comp, i) => (
          <div key={i} className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">RF 24-70mm F2.8L</p>
                <p className="text-sm font-bold text-foreground">&#x20C1; 8,499</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-bold text-muted-foreground">VS</div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{comp.name.replace("Canon ", "")}</p>
                <p className="text-sm font-bold text-foreground">{comp.price}</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {comp.differences.map((diff, j) => {
                const Icon = diff.icon
                return (
                  <div key={j} className="flex items-center gap-3">
                    <Icon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    <span className="text-sm text-foreground flex-1">{diff.label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      diff.favor === "current"
                        ? "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"
                    }`}>
                      {diff.favor === "current" ? "24-70mm wins" : "Other wins"}
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-2">
              <p className="text-xs font-medium text-muted-foreground">{comp.verdict}</p>
              <a href="#comparison" className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                Full comparison <ArrowRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
