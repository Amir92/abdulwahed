import { cn } from "@/lib/utils"

interface SARSymbolProps {
  className?: string
}

/** Renders the official Saudi Riyal symbol (U+20C1) */
export function SARSymbol({ className }: SARSymbolProps) {
  return (
    <span className={cn("font-sans", className)} aria-label="Saudi Riyal">
      {"\u20C1"}
    </span>
  )
}

/**
 * Formats a price number with the Saudi Riyal symbol.
 * Returns a string like "﹢1,299" — use <SARSymbol /> in JSX instead when possible.
 */
export function formatSAR(amount: number): string {
  return `\u20C1\u202F${amount.toLocaleString("en-SA")}`
}
