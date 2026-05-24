"use client"

import { MapPin, Phone, Clock, Navigation } from "lucide-react"

export type ServiceCenterRow = {
  name: string
  address: string
  phone: string
  hours: string
  distance: string
}

const DEFAULT_CENTERS: ServiceCenterRow[] = [
  {
    name: "Canon Service Center - Riyadh",
    address: "Al Olaya District, King Fahd Road, Riyadh",
    phone: "+966 11 123 4567",
    hours: "Sun-Thu: 9 AM - 6 PM",
    distance: "2.3 km",
  },
  {
    name: "Canon Service Center - Jeddah",
    address: "Tahlia Street, Al Rawdah District, Jeddah",
    phone: "+966 12 234 5678",
    hours: "Sun-Thu: 9 AM - 6 PM",
    distance: "850 km",
  },
  {
    name: "Canon Service Center - Dammam",
    address: "Prince Mohammed Bin Fahd Road, Dammam",
    phone: "+966 13 345 6789",
    hours: "Sun-Thu: 9 AM - 6 PM",
    distance: "395 km",
  },
]

export type ServiceCentersProps = {
  title?: string
  subtitle?: string
  centers?: ServiceCenterRow[]
}

export function ServiceCenters({
  title = "Canon Service Centers",
  subtitle = "Authorized repair and support locations across Saudi Arabia",
  centers,
}: ServiceCentersProps) {
  const list = centers && centers.length > 0 ? centers : DEFAULT_CENTERS

  return (
    <section className="py-10 border-t border-border">
      <h2 className="mb-2 text-xl font-bold text-foreground">{title}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{subtitle}</p>
      <div className="grid gap-4 md:grid-cols-3">
        {list.map((center, i) => (
          <div
            key={i}
            className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-sm"
          >
            <div className="mb-3 flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-medium text-muted-foreground">
                <Navigation className="h-2.5 w-2.5" /> {center.distance}
              </span>
            </div>
            <h3 className="text-sm font-bold text-foreground">{center.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{center.address}</p>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                <a href={`tel:${center.phone}`} className="text-primary hover:underline">
                  {center.phone}
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{center.hours}</span>
              </div>
            </div>
            <a
              href="#"
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Navigation className="h-3 w-3" /> Get directions
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}
