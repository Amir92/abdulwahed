"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

import { Link } from "@/i18n/navigation";
import type { CategoryHrefs } from "@/lib/catalog/category-hrefs-types";

type HeroProps = {
  categoryHrefs: CategoryHrefs;
};

export function Hero({ categoryHrefs }: HeroProps) {
  const slides = [
    {
      id: 1,
      href: "/cameras/brands/canon",
      image: "/images/home/banner-canon.png",
      alt: "Canon — Capture Beyond Reality",
    },
    {
      id: 2,
      href: categoryHrefs.floorCare,
      image: "/images/home/banner-dyson.png",
      alt: "Dyson V15 & Airwrap — Powerful. Intelligent. Engineered for life.",
    },
    {
      id: 3,
      href: categoryHrefs.coffeeMakersGrinders,
      image: "/images/home/banner-delonghi.png",
      alt: "De'Longhi Coffee Machines — Perfect Coffee. Every Day.",
    },
  ];

  const sideBanners = {
    left: {
      href: categoryHrefs.photography,
      image: "/images/home/banner-photography.png",
      alt: "Photography",
    },
    right: {
      href: categoryHrefs.smallAppliances,
      image: "/images/home/banner-home-appliances.png",
      alt: "Home appliances",
    },
  };

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [disableTransition, setDisableTransition] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const mobileSlides = [...slides, slides[0]];

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setDisableTransition(false);
      setCurrentSlide(index);
      setTimeout(() => setIsAnimating(false), 300);
    },
    [isAnimating]
  );

  useEffect(() => {
    if (currentSlide === slides.length) {
      const timer = setTimeout(() => {
        setDisableTransition(true);
        setCurrentSlide(0);
      }, 310);
      return () => clearTimeout(timer);
    }
  }, [currentSlide]);

  useEffect(() => {
    if (disableTransition) {
      const timer = setTimeout(() => setDisableTransition(false), 10);
      return () => clearTimeout(timer);
    }
  }, [disableTransition]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    if (!isAnimating) {
      setIsAnimating(true);
      setCurrentSlide((prev) => prev + 1);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  };

  const activeDot = currentSlide % slides.length;

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)]">
      <Link
        href={sideBanners.left.href}
        className="group relative hidden h-[260px] min-w-0 overflow-hidden rounded-xl md:block"
      >
        <Image
          src={sideBanners.left.image}
          alt={sideBanners.left.alt}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          sizes="20vw"
          priority
        />
      </Link>

      <div className="relative min-w-0 w-full">
        <div
          className="overflow-hidden md:hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={disableTransition ? "" : "transition-transform duration-300 ease-out"}
            style={{
              display: "flex",
              transform: `translateX(calc(-${currentSlide * 92}% - ${currentSlide * 8}px))`,
            }}
          >
            {mobileSlides.map((slide, index) => (
              <Link
                key={`${slide.id}-${index}`}
                href={slide.href}
                className="relative mr-2 h-[190px] min-w-[92%] flex-shrink-0 overflow-hidden rounded-xl"
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  className="object-cover object-center"
                  priority={index === 0}
                />
              </Link>
            ))}
          </div>
          <div className="mt-2 flex justify-center gap-1.5">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => goToSlide(index)}
                className={`rounded-full transition-all ${
                  index === activeDot ? "h-1.5 w-5 bg-primary" : "h-1.5 w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="relative hidden h-[260px] overflow-hidden rounded-xl shadow-sm md:block">
          <div
            className="flex h-full transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${activeDot * 100}%)` }}
          >
            {slides.map((slide, index) => (
              <Link
                key={slide.id}
                href={slide.href}
                className="group relative block h-[260px] min-w-full flex-shrink-0 overflow-hidden"
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                  priority={index === 0}
                  sizes="60vw"
                />
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition-all hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4 text-foreground" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition-all hover:bg-white"
          >
            <ChevronRight className="h-4 w-4 text-foreground" />
          </button>

          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all ${
                  index === activeDot ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <Link
        href={sideBanners.right.href}
        className="group relative hidden h-[260px] min-w-0 overflow-hidden rounded-xl md:block"
      >
        <Image
          src={sideBanners.right.image}
          alt={sideBanners.right.alt}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          sizes="20vw"
          priority
        />
      </Link>
    </div>
  );
}
