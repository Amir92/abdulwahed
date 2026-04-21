"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

const promos = [
  {
    id: 1,
    title: "Camera Bundles",
    subtitle: "Save up to 30%",
    image: "/images/home/hero-cameras.jpg",
    href: "/cameras",
    span: "col-span-2 row-span-2",
    size: "large",
  },
  {
    id: 2,
    title: "Coffee Machines",
    subtitle: "From &#x20C1; 749",
    image: "/images/home/cat-coffee.jpg",
    href: "#",
    span: "",
    size: "small",
  },
  {
    id: 3,
    title: "Dyson Collection",
    subtitle: "New Season",
    image: "/images/home/prod-dyson-v15.jpg",
    href: "#",
    span: "",
    size: "small",
  },
  {
    id: 4,
    title: "Kitchen Essentials",
    subtitle: "Top Picks",
    image: "/images/home/cat-airfryer.jpg",
    href: "#",
    span: "",
    size: "small",
  },
  {
    id: 5,
    title: "Personal Care",
    subtitle: "Trending Now",
    image: "/images/home/cat-personal.jpg",
    href: "#",
    span: "",
    size: "small",
  },
]

export function PromoGrid() {
  return (
    <section className="py-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {promos.map((promo) => (
          <a
            key={promo.id}
            href={promo.href}
            className={`group relative overflow-hidden rounded-xl ${promo.span} ${
              promo.size === "large" ? "min-h-[200px] md:min-h-[280px]" : "min-h-[130px]"
            }`}
          >
            <Image
              src={promo.image}
              alt={promo.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
                {promo.subtitle}
              </p>
              <h3
                className={`font-bold text-white ${
                  promo.size === "large" ? "text-xl md:text-2xl" : "text-sm"
                }`}
              >
                {promo.title}
              </h3>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-white/80 transition-all group-hover:gap-2 group-hover:text-white">
                Shop Now <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
