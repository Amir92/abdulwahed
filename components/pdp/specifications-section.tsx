"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

interface Spec {
  label: string
  value: string
}

interface SpecificationsSectionProps {
  specs: Spec[]
}

export function SpecificationsSection({ specs }: SpecificationsSectionProps) {
  const [showAll, setShowAll] = useState(false)

  return (
    <section id="specifications" className="mt-12">
      <h2 className="text-xl font-bold text-foreground mb-6">Technical Specifications</h2>
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <tbody>
            {(showAll ? specs : specs.slice(0, 8)).map((spec, i) => (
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
            onClick={() => setShowAll(!showAll)}
            className="flex w-full items-center justify-center gap-1 border-t border-border py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary/30"
          >
            {showAll ? "Show Less" : `Show All ${specs.length} Specs`}
            <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
    </section>
  )
}
