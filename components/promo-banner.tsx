"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

interface PromoBannerProps {
  image: string
  title: string
  subtitle: string
  cta: string
  href: string
  align?: "left" | "right" | "center"
  theme?: "dark" | "light"
}

export function PromoBanner({
  image,
  title,
  subtitle,
  cta,
  href,
  align = "left",
  theme = "dark",
}: PromoBannerProps) {
  const textColor = theme === "dark" ? "text-white" : "text-foreground"
  const subtitleColor = theme === "dark" ? "text-white/70" : "text-muted-foreground"
  const alignClass =
    align === "center"
      ? "items-center text-center"
      : align === "right"
      ? "items-end text-right"
      : "items-start text-left"

  return (
    <section className="py-4">
      <a
        href={href}
        className="group relative block h-[120px] overflow-hidden rounded-xl sm:h-[140px] lg:h-[160px]"
      >
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className={`absolute inset-0 flex flex-col justify-center px-6 sm:px-10 lg:px-14 ${alignClass}`}>
          <p className={`text-xs font-semibold uppercase tracking-widest ${subtitleColor}`}>
            {subtitle}
          </p>
          <h3 className={`mt-1 text-xl font-bold sm:text-2xl lg:text-3xl ${textColor}`}>
            {title}
          </h3>
          <span className={`mt-2 inline-flex items-center gap-1 text-sm font-semibold ${textColor} transition-all group-hover:gap-2`}>
            {cta} <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </a>
    </section>
  )
}
