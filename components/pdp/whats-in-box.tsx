import { Package, Check } from "lucide-react"

const DEFAULT_ROWS = [
  { name: "Canon RF 24-70mm F2.8L IS USM Lens", quantity: 1 },
  { name: "Canon Lens Hood EW-88E", quantity: 1 },
  { name: "Canon Lens Cap E-82 II (82mm)", quantity: 1 },
  { name: "Canon Lens Dust Cap RF", quantity: 1 },
  { name: "Canon Lens Soft Case LP1224", quantity: 1 },
  { name: "Warranty Card (3-Year Official)", quantity: 1 },
  { name: "User Manual", quantity: 1 },
]

export type WhatsInBoxRow = { name: string; quantity: number }

export type WhatsInBoxProps = {
  title?: string
  /**
   * `undefined` — use demo intro copy (static PDP).
   * `null` or `""` — hide intro paragraph (API PDP when CMS has no subtitle).
   */
  subtitle?: string | null
  /**
   * When omitted, demo package list is used (static PDP).
   * When provided (including `[]`), that list is used as-is.
   */
  rows?: WhatsInBoxRow[]
}

export function WhatsInBox({ title, subtitle, rows }: WhatsInBoxProps) {
  const boxItems = rows === undefined ? DEFAULT_ROWS : rows
  const heading = title ?? "What's in the Box"
  const intro =
    subtitle === null || subtitle === ""
      ? null
      : subtitle !== undefined
        ? subtitle
        : "Every item is factory-sealed with original Canon packaging and accessories."

  return (
    <section id="whats-in-box" className="mt-12">
      <h2 className="mb-6 text-xl font-bold text-foreground">{heading}</h2>
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Package className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            {intro ? <p className="mb-4 text-sm text-muted-foreground">{intro}</p> : null}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {boxItems.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-lg bg-secondary/40 px-4 py-3"
                >
                  <Check className="h-4 w-4 flex-shrink-0 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">x{item.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
