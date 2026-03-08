"use client"

import { useState, useEffect, useCallback } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

const slides = [
  {
    id: 1,
    title: "Canon EOS R6 Mark III",
    subtitle: "New Arrival",
    desc: "Full-frame mirrorless. 40fps burst. 8K video.",
    cta: "Shop Cameras",
    href: "/cameras",
    image: "/images/home/hero-cameras.jpg",
  },
  {
    id: 2,
    title: "DeLonghi Magnifica Evo",
    subtitle: "Best Seller",
    desc: "Barista-quality espresso at home. From bean to cup.",
    cta: "Shop Coffee Machines",
    href: "#",
    image: "/images/home/hero-coffee.jpg",
  },
  {
    id: 3,
    title: "Dyson V15 & Airwrap",
    subtitle: "Up to 40% Off",
    desc: "Premium home and personal care. Engineered for performance.",
    cta: "Shop Dyson",
    href: "#",
    image: "/images/home/hero-dyson.jpg",
  },
]

const sideBanners = [
  {
    title: "Gaming & Acc",
    subtitle: "New Collection",
    image: "/images/home/hero-side-gaming.jpg",
    href: "#",
  },
  {
    title: "Home Lighting",
    subtitle: "Smart Living",
    image: "/images/home/hero-side-lighting.jpg",
    href: "#",
  },
]

export function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return
      setIsAnimating(true)
      setCurrentSlide(index)
      setTimeout(() => setIsAnimating(false), 700)
    },
    [isAnimating]
  )

  useEffect(() => {
    const timer = setInterval(() => {
      goToSlide((currentSlide + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [currentSlide, goToSlide])

  const nextSlide = () => goToSlide((currentSlide + 1) % slides.length)
  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length)

  return (
    <div className="flex gap-3">
      {/* Left Side Banner */}
      <a
        href={sideBanners[0].href}
        className="group relative hidden w-[160px] flex-shrink-0 overflow-hidden rounded-xl lg:block"
      >
        <Image
          src={sideBanners[0].image}
          alt={sideBanners[0].title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
            {sideBanners[0].subtitle}
          </p>
          <h3 className="mt-0.5 text-sm font-bold leading-tight">{sideBanners[0].title}</h3>
        </div>
      </a>

      {/* Main Carousel */}
      <div className="relative flex-1 overflow-hidden rounded-xl shadow-2xl">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div key={slide.id} className="relative min-w-full h-[180px] md:h-[280px]">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                className="object-cover"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
              <div
                className={`absolute inset-0 flex flex-col justify-center px-6 md:px-12 ${
                  index === currentSlide ? "animate-slide-up" : ""
                }`}
              >
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 md:text-xs">
                  {slide.subtitle}
                </p>
                <h2 className="text-2xl font-bold text-white md:text-4xl lg:text-5xl text-balance leading-[1.1]">
                  {slide.title}
                </h2>
                <p className="mt-2 max-w-sm text-xs text-white/70 md:text-sm">{slide.desc}</p>
                <div className="mt-4">
                  <Button
                    asChild
                    className="group/btn bg-white text-foreground transition-all duration-300 hover:scale-105 hover:bg-white/90 hover:shadow-lg"
                  >
                    <a href={slide.href}>
                      <span className="transition-transform duration-300 group-hover/btn:translate-x-0.5">
                        {slide.cta}
                      </span>
                      <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <button
          onClick={prevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white"
        >
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white"
        >
          <ChevronRight className="h-4 w-4 text-foreground" />
        </button>

        {/* Progress Dots */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-500 ${
                index === currentSlide ? "w-8 bg-white" : "w-2 bg-white/50 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right Side Banner */}
      <a
        href={sideBanners[1].href}
        className="group relative hidden w-[160px] flex-shrink-0 overflow-hidden rounded-xl lg:block"
      >
        <Image
          src={sideBanners[1].image}
          alt={sideBanners[1].title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
            {sideBanners[1].subtitle}
          </p>
          <h3 className="mt-0.5 text-sm font-bold leading-tight">{sideBanners[1].title}</h3>
        </div>
      </a>
    </div>
  )
}
