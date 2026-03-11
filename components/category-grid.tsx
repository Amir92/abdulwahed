"use client"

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

export function CategoryGrid() {
  return (
    <section className="py-6">
      <h2 className="mb-4 px-4 md:px-0 text-xl font-bold text-foreground">Shop by Category</h2>
      
      {/* Mobile: Horizontal scrollable carousel (2 rows x 3+ items per row) */}
      <div className="md:hidden overflow-x-auto -mx-4 px-4 pb-2">
        <div className="flex gap-2 pb-2">
          {/* First Row */}
          <div className="flex gap-2 min-w-max">
            {categories.slice(0, 5).map((category, index) => (
              <a
                key={category.name}
                href={category.href}
                className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-3 opacity-0 animate-scale-in transition-all duration-300 hover:border-primary/30 hover:shadow-lg flex-shrink-0 w-24"
                style={{
                  animationDelay: `${index * 0.04}s`,
                  animationFillMode: "forwards",
                }}
              >
                <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-secondary/50">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-contain p-1 transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="text-center">
                  <span className="block text-[10px] font-semibold leading-tight text-foreground transition-colors duration-300 group-hover:text-primary">
                    {category.name}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Second Row */}
        <div className="flex gap-2 min-w-max pb-2 overflow-x-auto">
          {categories.slice(5, 10).map((category, index) => (
            <a
              key={category.name}
              href={category.href}
              className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-3 opacity-0 animate-scale-in transition-all duration-300 hover:border-primary/30 hover:shadow-lg flex-shrink-0 w-24"
              style={{
                animationDelay: `${(index + 5) * 0.04}s`,
                animationFillMode: "forwards",
              }}
            >
              <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-secondary/50">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-contain p-1 transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-semibold leading-tight text-foreground transition-colors duration-300 group-hover:text-primary">
                  {category.name}
                </span>
              </div>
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
