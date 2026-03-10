"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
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

const secondRowBanners = [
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

// V1: 3 banners in one row - Left 25%, Center 50%, Right 25% (height 260px)
function HeroV1() {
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
      {/* Left banner - 25% */}
      <a
        href={sideBanners[0].href}
        className="group relative w-[25%] overflow-hidden rounded-xl flex-shrink-0"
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

      {/* Main Carousel - 50% */}
      <div className="relative w-[50%] overflow-hidden rounded-xl shadow-lg flex-shrink-0">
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
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
                <span className="mb-2 inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:text-xs">
                  {slide.subtitle}
                </span>
                <h2 className="text-xl font-bold text-white sm:text-2xl text-balance leading-[1.1]">
                  {slide.title}
                </h2>
                <p className="mt-1 max-w-md text-xs text-white/70 sm:text-sm leading-relaxed">{slide.desc}</p>
                <p className="mt-1 text-xs font-bold text-white sm:text-sm">{slide.price}</p>
                <div className="mt-3">
                  <Button
                    asChild
                    className="bg-white text-foreground text-xs sm:text-sm transition-all hover:scale-105 hover:bg-white/90 hover:shadow-lg"
                  >
                    <a href={slide.href}>
                      {slide.cta}
                      <ChevronRight className="ml-1 h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronRight className="h-4 w-4 text-foreground" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 z-10">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right banner - 25% */}
      <a
        href={sideBanners[1].href}
        className="group relative w-[25%] overflow-hidden rounded-xl flex-shrink-0"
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

// V2: Slider 70% + Right banner 30% (height 260px)
function HeroV2() {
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
      {/* Main Carousel - 70% */}
      <div className="relative flex-1 overflow-hidden rounded-xl shadow-lg">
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
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
                <span className="mb-2 inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:text-xs">
                  {slide.subtitle}
                </span>
                <h2 className="text-xl font-bold text-white sm:text-2xl text-balance leading-[1.1]">
                  {slide.title}
                </h2>
                <p className="mt-1 max-w-md text-xs text-white/70 sm:text-sm leading-relaxed">{slide.desc}</p>
                <p className="mt-1 text-xs font-bold text-white sm:text-sm">{slide.price}</p>
                <div className="mt-3">
                  <Button
                    asChild
                    className="bg-white text-foreground text-xs sm:text-sm transition-all hover:scale-105 hover:bg-white/90 hover:shadow-lg"
                  >
                    <a href={slide.href}>
                      {slide.cta}
                      <ChevronRight className="ml-1 h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronRight className="h-4 w-4 text-foreground" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 z-10">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right banner - 30% */}
      <a
        href={sideBanners[1].href}
        className="group relative w-[30%] overflow-hidden rounded-xl flex-shrink-0"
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

// V3: Full width slider (100%) height 260px + Row of 2 small banners below (50% each, height 100px)
function HeroV3() {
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
    <div className="space-y-3">
      {/* Main Carousel - Full Width */}
      <div className="relative w-full overflow-hidden rounded-xl shadow-lg">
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
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 lg:px-14">
                <span className="mb-2 inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm sm:text-xs">
                  {slide.subtitle}
                </span>
                <h2 className="text-2xl font-bold text-white sm:text-3xl text-balance leading-[1.1]">
                  {slide.title}
                </h2>
                <p className="mt-2 max-w-md text-xs text-white/70 sm:text-sm leading-relaxed">{slide.desc}</p>
                <p className="mt-2 text-sm font-bold text-white">{slide.price}</p>
                <div className="mt-4">
                  <Button
                    asChild
                    className="bg-white text-foreground transition-all hover:scale-105 hover:bg-white/90 hover:shadow-lg"
                  >
                    <a href={slide.href}>
                      {slide.cta}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow-lg transition-all hover:scale-110 hover:bg-white z-10"
        >
          <ChevronRight className="h-4 w-4 text-foreground" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 z-10">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Row - 2 small banners (50% each, height 100px) */}
      <div className="flex gap-3">
        <a
          href={secondRowBanners[0].href}
          className="group relative flex-1 h-[100px] overflow-hidden rounded-xl"
        >
          <Image
            src={secondRowBanners[0].image}
            alt={secondRowBanners[0].title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">{secondRowBanners[0].label}</p>
            <p className="mt-0.5 text-xs font-bold text-white">{secondRowBanners[0].title}</p>
          </div>
        </a>

        <a
          href={secondRowBanners[1].href}
          className="group relative flex-1 h-[100px] overflow-hidden rounded-xl"
        >
          <Image
            src={secondRowBanners[1].image}
            alt={secondRowBanners[1].title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">{secondRowBanners[1].label}</p>
            <p className="mt-0.5 text-xs font-bold text-white">{secondRowBanners[1].title}</p>
          </div>
        </a>
      </div>
    </div>
  )
}

// Main Hero Component with URL query param logic
export function Hero() {
  const searchParams = useSearchParams()
  const variant = searchParams?.get("bannerVersion") || "v2"

  return (
    <div>
      {/* Version Label for Easy Reference */}
      <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-block rounded-full bg-muted px-3 py-1 font-medium">
          Banner Version: {variant.toUpperCase()}
        </span>
        <span className="text-[11px]">
          (Switch: ?bannerVersion=v1, v2, or v3)
        </span>
      </div>

      {/* Render appropriate version */}
      {variant === "v1" && <HeroV1 />}
      {variant === "v2" && <HeroV2 />}
      {variant === "v3" && <HeroV3 />}
      {!["v1", "v2", "v3"].includes(variant) && <HeroV2 />}
    </div>
  )
}
