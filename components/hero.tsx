"use client"

import { useState, useEffect, useCallback, useRef } from "react"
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
    price: "From SAR 4,999",
  },
  {
    id: 2,
    title: "DeLonghi Magnifica Evo",
    subtitle: "Best Seller",
    desc: "Barista-quality espresso at home. From bean to cup in seconds.",
    cta: "Shop Coffee Machines",
    href: "#",
    image: "/images/home/hero-coffee.jpg",
    price: "From SAR 2,299",
  },
  {
    id: 3,
    title: "Dyson V15 & Airwrap",
    subtitle: "Up to 40% Off",
    desc: "Premium home and personal care. Engineered for performance.",
    cta: "Shop Dyson",
    href: "#",
    image: "/images/home/hero-dyson.jpg",
    price: "From SAR 1,699",
  },
]

const sideBanners = [
  {
    image: "/images/home/hero-side-gaming.jpg",
    label: "New Collection",
    title: "Gaming & Acc",
    href: "#",
  },
  {
    image: "/images/home/hero-side-lighting.jpg",
    label: "Modern Smart Home - LED",
    title: "Home Lighting",
    href: "#",
  },
]

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [disableTransition, setDisableTransition] = useState(false)
  const touchStartX = useRef<number>(0)
  const touchEndX = useRef<number>(0)

  // Clone first slide appended at end for infinite loop feel
  const mobileSlides = [...slides, slides[0]]

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return
      setIsAnimating(true)
      setDisableTransition(false)
      setCurrentSlide(index)
      setTimeout(() => setIsAnimating(false), 700)
    },
    [isAnimating]
  )

  // After transitioning to the clone (index = slides.length), silently jump to real index 0
  useEffect(() => {
    if (currentSlide === slides.length) {
      const timer = setTimeout(() => {
        setDisableTransition(true)
        setCurrentSlide(0)
      }, 700)
      return () => clearTimeout(timer)
    }
  }, [currentSlide])

  // Re-enable transition after silent jump
  useEffect(() => {
    if (disableTransition) {
      const timer = setTimeout(() => setDisableTransition(false), 50)
      return () => clearTimeout(timer)
    }
  }, [disableTransition])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => prev + 1)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => { if (!isAnimating) { setIsAnimating(true); setCurrentSlide((prev) => prev + 1); setTimeout(() => setIsAnimating(false), 700) } }
  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length)

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide()
      else prevSlide()
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-3">
      {/* Left banner - 20% on desktop, hidden on mobile */}
      <a
        href={sideBanners[0].href}
        className="hidden md:flex group relative w-[20%] overflow-hidden rounded-xl flex-shrink-0 h-[260px]"
      >
        <Image
          src={sideBanners[0].image}
          alt={sideBanners[0].title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">{sideBanners[0].label}</p>
          <p className="mt-0.5 text-sm font-bold text-white">{sideBanners[0].title}</p>
        </div>
      </a>

      {/* Main Carousel - 60% on desktop, peek on mobile */}
      <div className="relative w-full md:w-[60%] flex-shrink-0">
        {/* Mobile: swipeable with peek of next slide and dots */}
        <div
          className="md:hidden overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={`flex ${disableTransition ? '' : 'transition-transform duration-700 ease-out'}`}
            style={{ transform: `translateX(calc(-${currentSlide * 92}% - ${currentSlide * 8}px))` }}
          >
            {mobileSlides.map((slide, index) => (
              <div key={`${slide.id}-${index}`} className="relative min-w-[92%] h-[190px] rounded-xl overflow-hidden mr-2 flex-shrink-0">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover"
                  priority={index === 0}
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center px-4">
                  <span className="mb-1 inline-flex w-fit items-center rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
                    {slide.subtitle}
                  </span>
                  <h2 className="text-base font-bold text-white text-balance leading-[1.1]">{slide.title}</h2>
                  <p className="mt-0.5 text-[10px] font-bold text-white">{slide.price}</p>
                  <div className="mt-2">
                    <Button asChild className="bg-white text-foreground text-[10px] px-2 py-1 h-7 hover:bg-white/90">
                      <a href={slide.href}>{slide.cta}<ChevronRight className="ml-1 h-3 w-3" /></a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Dots - mobile */}
          <div className="flex justify-center gap-1.5 mt-2">
            {slides.map((_, index) => (
              <span
                key={index}
                onClick={() => goToSlide(index)}
                className={`block rounded-full transition-all cursor-pointer ${index === currentSlide ? "w-5 h-1.5 bg-primary" : "w-1.5 h-1.5 bg-border"}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop: full carousel with arrows and dots */}
        <div className="hidden md:block relative overflow-hidden rounded-xl shadow-lg h-[260px]">
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {slides.map((slide, index) => (
              <div key={slide.id} className="relative min-w-full h-[260px]">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover"
                  priority={index === 0}
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center px-6 lg:px-10">
                  <span className="mb-2 inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
                    {slide.subtitle}
                  </span>
                  <h2 className="text-xl lg:text-2xl font-bold text-white text-balance leading-[1.1]">{slide.title}</h2>
                  <p className="mt-1 max-w-md text-sm text-white/70 leading-relaxed">{slide.desc}</p>
                  <p className="mt-1 text-sm font-bold text-white">{slide.price}</p>
                  <div className="mt-3">
                    <Button asChild className="bg-white text-foreground text-sm transition-all hover:scale-105 hover:bg-white/90 hover:shadow-lg">
                      <a href={slide.href}>{slide.cta}<ChevronRight className="ml-1 h-3 w-3" /></a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Arrows - desktop only */}
          <button onClick={prevSlide} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10">
            <ChevronLeft className="h-4 w-4 text-foreground" />
          </button>
          <button onClick={nextSlide} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10">
            <ChevronRight className="h-4 w-4 text-foreground" />
          </button>

          {/* Dots - desktop only */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 z-10">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all ${index === currentSlide ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right banner - 20% on desktop, hidden on mobile */}
      <a
        href={sideBanners[1].href}
        className="hidden md:flex group relative w-[20%] overflow-hidden rounded-xl flex-shrink-0 h-[260px]"
      >
        <Image
          src={sideBanners[1].image}
          alt={sideBanners[1].title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">{sideBanners[1].label}</p>
          <p className="mt-0.5 text-sm font-bold text-white">{sideBanners[1].title}</p>
        </div>
      </a>
    </div>
  )
}
