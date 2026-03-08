import { Headphones, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ConsultationCTA() {
  return (
    <section className="mt-12">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-primary/5 via-card to-primary/5 p-6 lg:p-8">
        <div className="flex flex-col items-center gap-6 text-center lg:flex-row lg:text-left">
          {/* Icon */}
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-primary/10">
            <Headphones className="h-8 w-8 text-primary" />
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground">
              Need Help Choosing the Right Lens?
            </h3>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              Our photography experts can help you find the perfect lens for your shooting style and budget.
              Book a free 15-minute consultation or chat with us now.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-shrink-0 gap-3">
            <Button className="gap-2 bg-brand-gradient hover:opacity-90">
              <MessageCircle className="h-4 w-4" /> Chat Now
            </Button>
            <Button variant="outline" className="gap-2">
              <Phone className="h-4 w-4" /> Call Us
            </Button>
          </div>
        </div>

        {/* Decorative dots */}
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full border border-primary/10" />
        <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full border border-primary/10" />
      </div>
    </section>
  )
}
