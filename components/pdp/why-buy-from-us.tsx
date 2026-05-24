import { BadgeCheck, Shield, Wrench, Headphones, Award, Truck, type LucideIcon } from "lucide-react"

const defaultReasons: { icon: LucideIcon; title: string; description: string; color: string; bg: string }[] = [
  {
    icon: BadgeCheck,
    title: "Authorized Canon Distributor",
    description:
      "Official Canon partner in Saudi Arabia. Every product is 100% genuine with full Canon support.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Shield,
    title: "3-Year Extended Warranty",
    description:
      "We offer an extra year of warranty beyond the standard Canon coverage at no additional cost.",
    color: "text-green-600",
    bg: "bg-green-100 dark:bg-green-950/40",
  },
  {
    icon: Wrench,
    title: "Local Service Center",
    description:
      "In-house repair and maintenance center in Riyadh. Fast turnaround with genuine Canon parts.",
    color: "text-blue-600",
    bg: "bg-blue-100 dark:bg-blue-950/40",
  },
  {
    icon: Headphones,
    title: "Expert Support Team",
    description:
      "Photographers and videographers on our team who can advise you on the right gear for your needs.",
    color: "text-purple-600",
    bg: "bg-purple-100 dark:bg-purple-950/40",
  },
  {
    icon: Truck,
    title: "Free Delivery Nationwide",
    description:
      "Fast, insured shipping across Saudi Arabia. Same-day delivery available in Riyadh and Jeddah.",
    color: "text-brand-start",
    bg: "bg-brand-start/10",
  },
  {
    icon: Award,
    title: "Trusted Since 1978",
    description:
      "Over 45 years of serving photographers and professionals in the Kingdom. Your satisfaction is our legacy.",
    color: "text-amber-600",
    bg: "bg-amber-100 dark:bg-amber-950/40",
  },
]

export type WhyBuyApiCard = { title: string; description?: string | null }

export type WhyBuyFromUsProps = {
  sectionTitle?: string
  sectionSubtitle?: string
  /** When non-empty, replaces the static demo cards (e.g. CMS `benefits`). */
  apiCards?: WhyBuyApiCard[]
}

export function WhyBuyFromUs({
  sectionTitle = "Why Buy From Us",
  sectionSubtitle = "More than just a store — your trusted partner for professional imaging equipment.",
  apiCards,
}: WhyBuyFromUsProps) {
  if (apiCards && apiCards.length === 0) {
    return null
  }

  if (apiCards && apiCards.length > 0) {
    return (
      <section className="mt-12">
        <h2 className="mb-2 text-xl font-bold text-foreground">{sectionTitle}</h2>
        <p className="mb-6 text-sm text-muted-foreground">{sectionSubtitle}</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apiCards.map((card, i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <BadgeCheck className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mb-1.5 text-sm font-bold text-foreground">{card.title}</h3>
              {card.description ? (
                <p className="text-xs leading-relaxed text-muted-foreground">{card.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <h2 className="mb-2 text-xl font-bold text-foreground">{sectionTitle}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{sectionSubtitle}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {defaultReasons.map((reason, i) => {
          const Icon = reason.icon
          return (
            <div
              key={i}
              className="group rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-md"
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${reason.bg} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon className={`h-5 w-5 ${reason.color}`} />
              </div>
              <h3 className="mb-1.5 text-sm font-bold text-foreground">{reason.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{reason.description}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
