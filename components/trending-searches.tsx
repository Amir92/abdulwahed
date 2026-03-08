import { TrendingUp } from "lucide-react"

const terms = [
  "Canon R6 III",
  "Dyson V15",
  "DeLonghi Evo",
  "Sony A7CR",
  "Airwrap",
  "Nikon Z8",
  "Godox LED",
  "Fujifilm X100VI",
  "Air Fryer",
  "Coffee Machine",
]

export function TrendingSearches() {
  return (
    <section className="py-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <TrendingUp className="h-3.5 w-3.5" />
          Trending:
        </div>
        {terms.map((term) => (
          <a
            key={term}
            href="#"
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
          >
            {term}
          </a>
        ))}
      </div>
    </section>
  )
}
