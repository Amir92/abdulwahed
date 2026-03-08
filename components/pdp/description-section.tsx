"use client"

import { AplusContent } from "@/components/pdp/aplus-content"

interface DescriptionSectionProps {
  description: string
}

export function DescriptionSection({ description }: DescriptionSectionProps) {
  return (
    <section id="description" className="mt-12">
      <h2 className="text-xl font-bold text-foreground mb-6">Product Description</h2>

      {/* A+ Rich Brand Content */}
      <AplusContent />

      {/* Text Description */}
      <div className="mt-10 prose prose-sm max-w-none">
        <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
          {description}
        </p>
      </div>
    </section>
  )
}
