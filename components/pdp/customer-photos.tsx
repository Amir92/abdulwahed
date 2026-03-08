"use client"

import { useState } from "react"
import { X, ChevronLeft, ChevronRight, Star, Camera } from "lucide-react"

const customerPhotos = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop",
    author: "Ahmed K.",
    caption: "Wedding shot at 70mm f/2.8",
    rating: 5,
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&h=600&fit=crop",
    author: "Sarah M.",
    caption: "Landscape at golden hour, 24mm",
    rating: 5,
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=600&h=600&fit=crop",
    author: "Omar R.",
    caption: "Portrait at 50mm f/2.8",
    rating: 4,
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600&h=600&fit=crop",
    author: "Fatima A.",
    caption: "Product photography for my business",
    rating: 5,
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=600&h=600&fit=crop",
    author: "Khalid H.",
    caption: "Riyadh skyline at 24mm",
    rating: 5,
  },
  {
    id: 6,
    image: "https://images.unsplash.com/photo-1504198453319-5ce911bafcde?w=600&h=600&fit=crop",
    author: "Nora S.",
    caption: "Street photography in Jeddah",
    rating: 5,
  },
]

export function CustomerPhotos() {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const navigate = (dir: "prev" | "next") => {
    setLightboxIndex((prev) =>
      dir === "next"
        ? (prev + 1) % customerPhotos.length
        : (prev - 1 + customerPhotos.length) % customerPhotos.length
    )
  }

  return (
    <>
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              Customer Photos
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({customerPhotos.length})
              </span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Real photos taken by customers with this lens
            </p>
          </div>
          <button className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <Camera className="h-4 w-4" /> Upload Your Photo
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {customerPhotos.map((photo, i) => (
            <button
              key={photo.id}
              onClick={() => openLightbox(i)}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border transition-all duration-300 hover:shadow-lg"
            >
              <img
                src={photo.image}
                alt={photo.caption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                crossOrigin="anonymous"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute bottom-2 left-2 right-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="truncate text-xs font-medium text-white">{photo.author}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            onClick={() => navigate("prev")}
            className="absolute left-4 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="max-h-[80vh] max-w-[80vw]">
            <img
              src={customerPhotos[lightboxIndex].image}
              alt={customerPhotos[lightboxIndex].caption}
              className="max-h-[70vh] rounded-lg object-contain"
              crossOrigin="anonymous"
            />
            <div className="mt-4 text-center">
              <div className="mb-1 flex justify-center gap-0.5">
                {[...Array(5)].map((_, j) => (
                  <Star
                    key={j}
                    className={`h-4 w-4 ${
                      j < customerPhotos[lightboxIndex].rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-gray-600 text-gray-600"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm font-medium text-white">
                {customerPhotos[lightboxIndex].caption}
              </p>
              <p className="text-xs text-white/60">
                by {customerPhotos[lightboxIndex].author}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("next")}
            className="absolute right-4 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 top-1/2 -translate-y-1/2"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </>
  )
}
