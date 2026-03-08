import { Package, Check } from "lucide-react"

const boxItems = [
  { name: "Canon RF 24-70mm F2.8L IS USM Lens", quantity: 1 },
  { name: "Canon Lens Hood EW-88E", quantity: 1 },
  { name: "Canon Lens Cap E-82 II (82mm)", quantity: 1 },
  { name: "Canon Lens Dust Cap RF", quantity: 1 },
  { name: "Canon Lens Soft Case LP1224", quantity: 1 },
  { name: "Warranty Card (3-Year Official)", quantity: 1 },
  { name: "User Manual", quantity: 1 },
]

export function WhatsInBox() {
  return (
    <section className="mt-12">
      <h2 className="mb-6 text-xl font-bold text-foreground">{"What's in the Box"}</h2>
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Package className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="mb-4 text-sm text-muted-foreground">
              Every item is factory-sealed with original Canon packaging and accessories.
            </p>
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
