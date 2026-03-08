"use client"

import { useState } from "react"
import { Aperture } from "lucide-react"

const sampleShots = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=500&fit=crop",
    focalLength: "24mm",
    aperture: "f/8",
    iso: "ISO 100",
    shutter: "1/250s",
    category: "Landscape",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=800&h=500&fit=crop",
    focalLength: "70mm",
    aperture: "f/2.8",
    iso: "ISO 400",
    shutter: "1/500s",
    category: "Portrait",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=800&h=500&fit=crop",
    focalLength: "50mm",
    aperture: "f/4",
    iso: "ISO 200",
    shutter: "1/125s",
    category: "Product",
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=500&fit=crop",
    focalLength: "35mm",
    aperture: "f/5.6",
    iso: "ISO 100",
    shutter: "1/500s",
    category: "Nature",
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&h=500&fit=crop",
    focalLength: "24mm",
    aperture: "f/11",
    iso: "ISO 100",
    shutter: "1/60s",
    category: "Architecture",
  },
  {
    id: 6,
    image: "https://images.unsplash.com/photo-1504198453319-5ce911bafcde?w=800&h=500&fit=crop",
    focalLength: "50mm",
    aperture: "f/2.8",
    iso: "ISO 800",
    shutter: "1/160s",
    category: "Street",
  },
]

const categories = ["All", "Landscape", "Portrait", "Product", "Nature", "Architecture", "Street"]

export function SamplePhotos() {
  const [activeCategory, setActiveCategory] = useState("All")
  const [hoveredId, setHoveredId] = useState<number | null>(null)

  const filtered =
    activeCategory === "All"
      ? sampleShots
      : sampleShots.filter((s) => s.category === activeCategory)

  return (
    <section className="mt-12">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-foreground">
          Sample Photos Taken With This Lens
        </h2>
        <p className="text-sm text-muted-foreground">
          See what this lens can do at different focal lengths and apertures
        </p>
      </div>

      {/* Category Filter */}
      <div className="mt-4 mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              activeCategory === cat
                ? "border-primary bg-primary text-white"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((shot) => (
          <div
            key={shot.id}
            className="group relative overflow-hidden rounded-xl border border-border"
            onMouseEnter={() => setHoveredId(shot.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={shot.image}
                alt={`${shot.category} at ${shot.focalLength}`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                crossOrigin="anonymous"
              />
            </div>

            {/* EXIF overlay */}
            <div
              className={`absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 ${
                hoveredId === shot.id ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="w-full p-4">
                <p className="mb-2 text-sm font-semibold text-white">{shot.category}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="flex items-center gap-1 rounded bg-white/20 px-2 py-1 text-xs text-white backdrop-blur-sm">
                    <Aperture className="h-3 w-3" /> {shot.focalLength}
                  </span>
                  <span className="rounded bg-white/20 px-2 py-1 text-xs text-white backdrop-blur-sm">
                    {shot.aperture}
                  </span>
                  <span className="rounded bg-white/20 px-2 py-1 text-xs text-white backdrop-blur-sm">
                    {shot.iso}
                  </span>
                  <span className="rounded bg-white/20 px-2 py-1 text-xs text-white backdrop-blur-sm">
                    {shot.shutter}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
