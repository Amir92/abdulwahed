"use client"

import { MapPin, Truck, Clock, Check } from "lucide-react"

const cities = [
  { name: "Riyadh", delivery: "Tomorrow", express: "Today (by 9 PM)", stock: true, highlight: true },
  { name: "Jeddah", delivery: "2 days", express: "Tomorrow", stock: true, highlight: false },
  { name: "Dammam", delivery: "2 days", express: "Tomorrow", stock: true, highlight: false },
  { name: "Makkah", delivery: "2-3 days", express: "2 days", stock: true, highlight: false },
  { name: "Madinah", delivery: "2-3 days", express: "2 days", stock: true, highlight: false },
  { name: "Khobar", delivery: "2 days", express: "Tomorrow", stock: true, highlight: false },
  { name: "Tabuk", delivery: "3-4 days", express: "2-3 days", stock: true, highlight: false },
  { name: "Abha", delivery: "3-5 days", express: "3 days", stock: false, highlight: false },
]

export function RegionalAvailability() {
  return (
    <section className="py-10 border-t border-border">
      <h2 className="mb-2 text-xl font-bold text-foreground">Delivery Across Saudi Arabia</h2>
      <p className="mb-6 text-sm text-muted-foreground">Estimated delivery times by city</p>
      <div className="overflow-hidden rounded-xl border border-border">
        {/* Header */}
        <div className="grid grid-cols-4 bg-secondary/60 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <span>City</span>
          <span>Standard Delivery</span>
          <span>Express Delivery</span>
          <span>Stock</span>
        </div>
        {/* Rows */}
        {cities.map((city, i) => (
          <div
            key={city.name}
            className={`grid grid-cols-4 items-center px-4 py-3 text-sm ${
              i % 2 === 0 ? "bg-card" : "bg-secondary/20"
            } ${city.highlight ? "border-l-2 border-l-primary bg-primary/5" : ""}`}
          >
            <div className="flex items-center gap-2">
              <MapPin className={`h-3.5 w-3.5 ${city.highlight ? "text-primary" : "text-muted-foreground"}`} />
              <span className={`font-medium ${city.highlight ? "text-primary" : "text-foreground"}`}>
                {city.name}
                {city.highlight && <span className="ml-1.5 text-[10px] rounded bg-primary/10 px-1.5 py-0.5 text-primary font-semibold">Your city</span>}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-green-500" />
              <span className="text-foreground">{city.delivery}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-yellow-500" />
              <span className="text-foreground">{city.express}</span>
            </div>
            <div>
              {city.stock ? (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <Check className="h-3.5 w-3.5" /> In Stock
                </span>
              ) : (
                <span className="text-orange-500 font-medium text-xs">Ships from Riyadh</span>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Free standard delivery on orders over &#x20C1; 200. Express delivery available for an additional &#x20C1; 29.
      </p>
    </section>
  )
}
