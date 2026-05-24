"use client"

import { AplusContent } from "@/components/pdp/aplus-content"

interface DescriptionSectionProps {
  description: string
  /** When true, skip the static A+ brand block (API PDP). */
  hideAplus?: boolean
}

export function DescriptionSection({ description, hideAplus }: DescriptionSectionProps) {
  return (
    <section id="description" className="mt-12">
      <h2 className="text-xl font-bold text-foreground mb-6">Product Description</h2>

      {hideAplus ? null : <AplusContent />}

      {/* Text Description */}
      <div className={`prose prose-sm max-w-none ${hideAplus ? "" : "mt-10"}`}>
        <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
          {description}
        </p>
      </div>
    </section>
  )
}
