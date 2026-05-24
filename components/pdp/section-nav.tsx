"use client"

import { useState, useEffect, useRef } from "react"

export type SectionNavItem = { id: string; label: string }

const DEFAULT_SECTIONS: SectionNavItem[] = [
  { id: "product-top", label: "Overview" },
  { id: "cross-sell", label: "Bundle" },
  { id: "description", label: "Description" },
  { id: "specifications", label: "Specs" },
  { id: "sample-photos", label: "Samples" },
  { id: "video-reviews", label: "Videos" },
  { id: "comparison", label: "Compare" },
  { id: "reviews", label: "Reviews" },
  { id: "qa-section", label: "Q&A" },
  { id: "why-buy", label: "Why Us" },
]

export type SectionNavProps = {
  /** When set (e.g. API PDP), only these anchors are shown — must match `id`s on the page. */
  sections?: SectionNavItem[]
}

export function SectionNav({ sections: sectionsProp }: SectionNavProps = {}) {
  const sections = sectionsProp ?? DEFAULT_SECTIONS
  const [visible, setVisible] = useState(false)
  const [activeSection, setActiveSection] = useState("product-top")
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 700)

      // Find active section
      let current = "product-top"
      for (const section of sections) {
        const el = document.getElementById(section.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 110) {
            current = section.id
          }
        }
      }
      setActiveSection(current)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [sections])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const offset = 100
      const y = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  useEffect(() => {
    if (!navRef.current) return
    const activeEl = navRef.current.querySelector(`[data-section="${activeSection}"]`)
    if (activeEl) {
      (activeEl as HTMLElement).scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
    }
  }, [activeSection])

  return (
    <div
      className={`fixed top-[57px] left-0 right-0 z-40 border-b border-border bg-card transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
      }`}
    >
      <div
        ref={navRef}
        className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 lg:px-6 scrollbar-none"
      >
        {sections.map((section) => (
          <button
            key={section.id}
            data-section={section.id}
            onClick={() => scrollTo(section.id)}
            className={`flex-shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeSection === section.id
                ? "border-primary text-primary"
                : "border-transparent text-foreground/70 hover:text-foreground hover:border-border"
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>
    </div>
  )
}
