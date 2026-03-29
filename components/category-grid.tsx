"use client"

import { useRef } from "react"
import Image from "next/image"

const categories = [
  { name: "Cameras", image: "/images/home/cat-cameras.jpg", count: 250, href: "/cameras" },
  { name: "Hand Blender", image: "/images/home/cat-blender.jpg", count: 45, href: "#" },
  { name: "Coffee Machines", image: "/images/home/cat-coffee.jpg", count: 120, href: "#" },
  { name: "Vacuum Cleaners", image: "/images/home/cat-vacuum.jpg", count: 85, href: "#" },
  { name: "Personal Care", image: "/images/home/cat-personal.jpg", count: 190, href: "#" },
  { name: "Home Lighting", image: "/images/home/cat-lighting.jpg", count: 75, href: "#" },
  { name: "Garment Care", image: "/images/home/cat-garment.jpg", count: 35, href: "#" },
  { name: "Air Fryer", image: "/images/home/cat-airfryer.jpg", count: 60, href: "#" },
  { name: "Kitchen Machine", image: "/images/home/cat-kitchen.jpg", count: 95, href: "#" },
  { name: "Gaming & Acc", image: "/images/home/cat-gaming.jpg", count: 310, href: "#" },
]

/* Card width: 3 full cards + 75% of 4th visible = divisor 3.25 */
const CARD_WIDTH = 'calc((100vw - 2rem) / 3.25)'

const cardStyle = {
  width: CARD_WIDTH,
  scrollbarWidth: 'none' as const,
}

export function CategoryGrid() {
  const row1Ref = useRef<HTMLDivElement>(null)
  const row2Ref = useRef<HTMLDivElement>(null)

  const syncScroll = (source: HTMLDivElement, target: HTMLDivElement | null) => {
    if (target) target.scrollLeft = source.scrollLeft
  }

  return (
    <section className="py-6">
      {/* Mobile: Two rows that scroll in sync — 4th item 75% visible */}
      <div className="md:hidden space-y-2">
        {/* Row 1 */}
        <div
          ref={row1Ref}
          className="flex gap-2 overflow-x-auto px-4 pb-1"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
          onScroll={(e) => syncScroll(e.currentTarget, row2Ref.current)}
        >
          {categories.slice(0, 5).map((category) => (
            <a
              key={category.name}
              href={category.href}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-2.5 flex-shrink-0"
              style={{ width: CARD_WIDTH }}
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-secondary/50">
                <Image src={category.image} alt={category.name} fill className="object-contain p-1 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <span className="block text-[10px] font-semibold leading-tight text-center text-foreground group-hover:text-primary w-full truncate">
                {category.name}
              </span>
            </a>
          ))}
        </div>

        {/* Row 2 */}
        <div
          ref={row2Ref}
          className="flex gap-2 overflow-x-auto px-4 pb-1"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
          onScroll={(e) => syncScroll(e.currentTarget, row1Ref.current)}
        >
          {categories.slice(5, 10).map((category) => (
            <a
              key={category.name}
              href={category.href}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-2.5 flex-shrink-0"
              style={{ width: CARD_WIDTH }}
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-secondary/50">
                <Image src={category.image} alt={category.name} fill className="object-contain p-1 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <span className="block text-[10px] font-semibold leading-tight text-center text-foreground group-hover:text-primary w-full truncate">
                {category.name}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Desktop: Grid layout (unchanged) */}
      <div className="hidden md:grid grid-cols-5 md:grid-cols-10 gap-3">
        {categories.map((category, index) => (
          <a
            key={category.name}
            href={category.href}
            className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-2 opacity-0 animate-scale-in transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
            style={{ animationDelay: `${index * 0.04}s`, animationFillMode: "forwards" }}
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-secondary/50 sm:h-16 sm:w-16">
              <Image src={category.image} alt={category.name} fill className="object-contain p-1 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <div className="text-center">
              <span className="block text-[11px] font-semibold leading-tight text-foreground transition-colors duration-300 group-hover:text-primary">
                {category.name}
              </span>
              <span className="text-[9px] text-muted-foreground">{category.count}+ items</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}


const categories = [
  { name: "Cameras", image: "/images/home/cat-cameras.jpg", count: 250, href: "/cameras" },
  { name: "Hand Blender", image: "/images/home/cat-blender.jpg", count: 45, href: "#" },
  { name: "Coffee Machines", image: "/images/home/cat-coffee.jpg", count: 120, href: "#" },
  { name: "Vacuum Cleaners", image: "/images/home/cat-vacuum.jpg", count: 85, href: "#" },
  { name: "Personal Care", image: "/images/home/cat-personal.jpg", count: 190, href: "#" },
  { name: "Home Lighting", image: "/images/home/cat-lighting.jpg", count: 75, href: "#" },
  { name: "Garment Care", image: "/images/home/cat-garment.jpg", count: 35, href: "#" },
  { name: "Air Fryer", image: "/images/home/cat-airfryer.jpg", count: 60, href: "#" },
  { name: "Kitchen Machine", image: "/images/home/cat-kitchen.jpg", count: 95, href: "#" },
  { name: "Gaming & Acc", image: "/images/home/cat-gaming.jpg", count: 310, href: "#" },
]

export function CategoryGrid() {
  return (
    <section className="py-6">
      {/* Mobile: Two native-scroll rows — 4th item peeks to hint scrollability */}
      <div className="md:hidden space-y-2">
        {/* Row 1 */}
        <div
          className="flex gap-2 overflow-x-auto px-4 pb-1"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {categories.slice(0, 5).map((category, index) => (
            <a
              key={category.name}
              href={category.href}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-2.5 flex-shrink-0"
              style={{ width: 'calc((100vw - 2rem) / 3.75)' }}
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-secondary/50">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-contain p-1 transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className="block text-[10px] font-semibold leading-tight text-center text-foreground group-hover:text-primary w-full truncate">
                {category.name}
              </span>
            </a>
          ))}
        </div>

        {/* Row 2 */}
        <div
          className="flex gap-2 overflow-x-auto px-4 pb-1"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {categories.slice(5, 10).map((category, index) => (
            <a
              key={category.name}
              href={category.href}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-2.5 flex-shrink-0"
              style={{ width: 'calc((100vw - 2rem) / 3.75)' }}
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-secondary/50">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-contain p-1 transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className="block text-[10px] font-semibold leading-tight text-center text-foreground group-hover:text-primary w-full truncate">
                {category.name}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Desktop: Grid layout (unchanged) */}
      <div className="hidden md:grid grid-cols-5 md:grid-cols-10 gap-3">
        {categories.map((category, index) => (
          <a
            key={category.name}
            href={category.href}
            className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-2 opacity-0 animate-scale-in transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
            style={{
              animationDelay: `${index * 0.04}s`,
              animationFillMode: "forwards",
            }}
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-secondary/50 sm:h-16 sm:w-16">
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-contain p-1 transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <div className="text-center">
              <span className="block text-[11px] font-semibold leading-tight text-foreground transition-colors duration-300 group-hover:text-primary">
                {category.name}
              </span>
              <span className="text-[9px] text-muted-foreground">{category.count}+ items</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
