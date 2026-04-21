import { Truck, Shield, CreditCard, Headphones, RotateCcw } from "lucide-react"

const badges = [
  { icon: Shield, label: "Authorized Dealer", desc: "100% Genuine Products" },
  { icon: Truck, label: "Free Shipping", desc: "On orders &#x20C1; 200+" },
  { icon: CreditCard, label: "Split Payments", desc: "4 installments with Tamara" },
  { icon: RotateCcw, label: "Easy Returns", desc: "14-day return policy" },
  { icon: Headphones, label: "Expert Support", desc: "7 days a week" },
]

export function TrustStrip() {
  return (
    <section className="border-y border-border bg-card py-3">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 overflow-x-auto px-4 lg:px-6">
        {badges.map((b) => (
          <div key={b.label} className="flex flex-shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <b.icon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">{b.label}</p>
              <p className="text-[10px] text-muted-foreground">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
