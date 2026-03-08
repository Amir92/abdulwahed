"use client"

import { useState } from "react"
import { Palette, X, Check, Sun, Moon } from "lucide-react"

const themes = [
  {
    id: "default",
    name: "Default (Teal)",
    preview: ["#0ea5a4", "#0e9196", "#7c3aed"],
    vars: {
      "--brand-start": "oklch(0.65 0.15 190)",
      "--brand-mid": "oklch(0.6 0.14 195)",
      "--brand-end": "oklch(0.5 0.18 285)",
      "--brand-start-rgb": "14 165 164",
      "--brand-end-rgb": "124 58 237",
    },
    bgTint: "oklch(0.98 0.01 200)",
    cardTint: "oklch(0.99 0.005 200)",
  },
  {
    id: "mega-sale",
    name: "Mega Sale (Red)",
    preview: ["#dc322f", "#c02020", "#b91c1c"],
    vars: {
      "--brand-start": "oklch(0.6 0.24 25)",
      "--brand-mid": "oklch(0.55 0.22 20)",
      "--brand-end": "oklch(0.5 0.2 15)",
      "--brand-start-rgb": "220 50 47",
      "--brand-end-rgb": "185 28 28",
    },
    bgTint: "oklch(0.98 0.01 25)",
    cardTint: "oklch(0.99 0.005 25)",
  },
  {
    id: "national-day",
    name: "National Day (Green)",
    preview: ["#16a34a", "#15803d", "#166534"],
    vars: {
      "--brand-start": "oklch(0.55 0.17 150)",
      "--brand-mid": "oklch(0.5 0.15 145)",
      "--brand-end": "oklch(0.45 0.13 140)",
      "--brand-start-rgb": "22 163 74",
      "--brand-end-rgb": "21 128 61",
    },
    bgTint: "oklch(0.98 0.01 150)",
    cardTint: "oklch(0.99 0.005 150)",
  },
  {
    id: "ramadan",
    name: "Ramadan (Gold)",
    preview: ["#ca8a04", "#b45309", "#92400e"],
    vars: {
      "--brand-start": "oklch(0.7 0.16 80)",
      "--brand-mid": "oklch(0.6 0.15 60)",
      "--brand-end": "oklch(0.5 0.14 40)",
      "--brand-start-rgb": "202 138 4",
      "--brand-end-rgb": "180 83 9",
    },
    bgTint: "oklch(0.98 0.01 80)",
    cardTint: "oklch(0.99 0.005 80)",
  },
  {
    id: "white-friday",
    name: "White Friday (Black & Gold)",
    preview: ["#404040", "#a16207", "#404040"],
    vars: {
      "--brand-start": "oklch(0.35 0.02 270)",
      "--brand-mid": "oklch(0.55 0.12 70)",
      "--brand-end": "oklch(0.35 0.02 270)",
      "--brand-start-rgb": "64 64 64",
      "--brand-end-rgb": "64 64 64",
    },
    bgTint: "oklch(0.97 0.005 70)",
    cardTint: "oklch(0.98 0.003 70)",
  },
]

type BgMode = "white" | "offwhite" | "teal-tint" | "theme-tint"
type CardMode = "white" | "subtle" | "theme-tint"

const bgModes: { id: BgMode; label: string }[] = [
  { id: "white", label: "Pure White" },
  { id: "offwhite", label: "Off-White" },
  { id: "teal-tint", label: "Teal Tint" },
  { id: "theme-tint", label: "Theme Tint" },
]

const cardModes: { id: CardMode; label: string }[] = [
  { id: "white", label: "White" },
  { id: "subtle", label: "Soft Gray" },
  { id: "theme-tint", label: "Theme Tint" },
]

const lightTokens = {
  "--foreground": "oklch(0.2 0.02 270)",
  "--card-foreground": "oklch(0.2 0.02 270)",
  "--popover": "oklch(1 0 0)",
  "--popover-foreground": "oklch(0.2 0.02 270)",
  "--primary": "oklch(0.55 0.15 200)",
  "--primary-foreground": "oklch(1 0 0)",
  "--secondary": "oklch(0.96 0.02 200)",
  "--secondary-foreground": "oklch(0.4 0.1 270)",
  "--muted": "oklch(0.95 0.01 200)",
  "--muted-foreground": "oklch(0.5 0.05 270)",
  "--accent": "oklch(0.5 0.18 285)",
  "--accent-foreground": "oklch(1 0 0)",
  "--border": "oklch(0.9 0.02 200)",
  "--input": "oklch(0.95 0.01 200)",
  "--ring": "oklch(0.55 0.15 200)",
}

const darkTokens = {
  "--background": "oklch(0.13 0.01 270)",
  "--foreground": "oklch(0.95 0.005 200)",
  "--card": "oklch(0.17 0.01 270)",
  "--card-foreground": "oklch(0.95 0.005 200)",
  "--popover": "oklch(0.17 0.01 270)",
  "--popover-foreground": "oklch(0.95 0.005 200)",
  "--primary": "oklch(0.65 0.15 190)",
  "--primary-foreground": "oklch(0.13 0.01 270)",
  "--secondary": "oklch(0.22 0.01 270)",
  "--secondary-foreground": "oklch(0.9 0.005 200)",
  "--muted": "oklch(0.22 0.01 270)",
  "--muted-foreground": "oklch(0.65 0.02 270)",
  "--accent": "oklch(0.22 0.01 270)",
  "--accent-foreground": "oklch(0.95 0.005 200)",
  "--border": "oklch(0.25 0.01 270)",
  "--input": "oklch(0.22 0.01 270)",
  "--ring": "oklch(0.55 0.15 200)",
}

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("default")
  const [bgMode, setBgMode] = useState<BgMode>("offwhite")
  const [cardMode, setCardMode] = useState<CardMode>("white")
  const [isDark, setIsDark] = useState(false)

  const applyTheme = (themeId: string) => {
    const theme = themes.find((t) => t.id === themeId)
    if (!theme) return

    const root = document.documentElement
    Object.entries(theme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })

    setActive(themeId)

    if (!isDark) {
      applyBgMode(bgMode, theme)
      applyCardMode(cardMode, theme)
    }
  }

  const applyBgMode = (mode: BgMode, theme?: (typeof themes)[0]) => {
    const currentTheme = theme ?? themes.find((t) => t.id === active)
    if (!currentTheme || isDark) return

    const root = document.documentElement
    switch (mode) {
      case "white":
        root.style.setProperty("--background", "oklch(1 0 0)")
        break
      case "offwhite":
        root.style.setProperty("--background", "oklch(0.98 0.002 250)")
        break
      case "teal-tint":
        root.style.setProperty("--background", "oklch(0.98 0.01 200)")
        break
      case "theme-tint":
        root.style.setProperty("--background", currentTheme.bgTint)
        break
    }
    setBgMode(mode)
  }

  const applyCardMode = (mode: CardMode, theme?: (typeof themes)[0]) => {
    const currentTheme = theme ?? themes.find((t) => t.id === active)
    if (!currentTheme || isDark) return

    const root = document.documentElement
    switch (mode) {
      case "white":
        root.style.setProperty("--card", "oklch(1 0 0)")
        break
      case "subtle":
        root.style.setProperty("--card", "oklch(0.985 0.002 250)")
        break
      case "theme-tint":
        root.style.setProperty("--card", currentTheme.cardTint)
        break
    }
    setCardMode(mode)
  }

  const toggleDarkMode = () => {
    const root = document.documentElement
    const goingDark = !isDark

    if (goingDark) {
      root.classList.add("dark")
      Object.entries(darkTokens).forEach(([key, value]) => {
        root.style.setProperty(key, value)
      })
    } else {
      root.classList.remove("dark")
      Object.entries(lightTokens).forEach(([key, value]) => {
        root.style.setProperty(key, value)
      })
      const currentTheme = themes.find((t) => t.id === active)
      if (currentTheme) {
        applyBgMode(bgMode, currentTheme)
        applyCardMode(cardMode, currentTheme)
      }
    }

    setIsDark(goingDark)
  }

  return (
    <div className="fixed bottom-6 left-6 z-[100]">
      {/* Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-background shadow-lg transition-transform hover:scale-110 active:scale-95"
        aria-label="Toggle theme switcher"
      >
        {open ? <X className="h-5 w-5" /> : <Palette className="h-5 w-5" />}
      </button>

      {/* Panel */}
      {open && (
        <div className="absolute bottom-16 left-0 w-80 max-h-[80vh] overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">

          {/* Dark Mode Toggle */}
          <div className="mb-4 flex items-center justify-between rounded-lg border border-border p-3">
            <div className="flex items-center gap-2.5">
              {isDark ? <Moon className="h-4 w-4 text-blue-400" /> : <Sun className="h-4 w-4 text-amber-500" />}
              <span className="text-sm font-bold text-foreground">{isDark ? "Dark Mode" : "Light Mode"}</span>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`relative h-6 w-11 rounded-full transition-colors ${isDark ? "bg-blue-500" : "bg-border"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${isDark ? "translate-x-5" : "translate-x-0"}`}
              />
              <span className="sr-only">Toggle dark mode</span>
            </button>
          </div>

          {/* Brand Theme Section */}
          <p className="mb-1 text-sm font-bold text-foreground">Brand Theme</p>
          <p className="mb-3 text-xs text-muted-foreground">
            Preview seasonal campaigns live.
          </p>

          <div className="space-y-1.5">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => applyTheme(theme.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-all ${
                  active === theme.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border hover:border-primary/30 hover:bg-secondary/50"
                }`}
              >
                <div className="flex -space-x-1.5">
                  {theme.preview.map((color, i) => (
                    <div
                      key={i}
                      className="h-5 w-5 rounded-full border-2 border-card"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="flex-1 text-sm font-medium text-foreground">
                  {theme.name}
                </span>
                {active === theme.id && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}
          </div>

          {/* Background Mode Section */}
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-1 text-sm font-bold text-foreground">Background</p>
            <p className="mb-3 text-xs text-muted-foreground">
              Page background style.{isDark ? " (Locked in dark mode)" : ""}
            </p>

            <div className="grid grid-cols-4 gap-1.5">
              {bgModes.map((mode) => {
                const currentTheme = themes.find((t) => t.id === active)
                const previewColors: Record<BgMode, string> = {
                  white: "#ffffff",
                  offwhite: "#f7f7f8",
                  "teal-tint": "#f0fafa",
                  "theme-tint": currentTheme ? currentTheme.preview[0] + "10" : "#f0fafa",
                }

                return (
                  <button
                    key={mode.id}
                    onClick={() => applyBgMode(mode.id)}
                    disabled={isDark}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-all ${
                      isDark ? "opacity-40 cursor-not-allowed" : ""
                    } ${
                      bgMode === mode.id && !isDark
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    <div
                      className="h-6 w-full rounded border border-border/50"
                      style={{ backgroundColor: previewColors[mode.id] }}
                    />
                    <span className="text-[9px] font-medium text-foreground leading-tight text-center">
                      {mode.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Card Style Section */}
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-1 text-sm font-bold text-foreground">Card Style</p>
            <p className="mb-3 text-xs text-muted-foreground">
              Product cards, sections, panels.{isDark ? " (Locked in dark mode)" : ""}
            </p>

            <div className="grid grid-cols-3 gap-1.5">
              {cardModes.map((mode) => {
                const currentTheme = themes.find((t) => t.id === active)
                const previewColors: Record<CardMode, string> = {
                  white: "#ffffff",
                  subtle: "#f9f9fa",
                  "theme-tint": currentTheme ? currentTheme.preview[0] + "08" : "#fafafa",
                }

                return (
                  <button
                    key={mode.id}
                    onClick={() => applyCardMode(mode.id)}
                    disabled={isDark}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-all ${
                      isDark ? "opacity-40 cursor-not-allowed" : ""
                    } ${
                      cardMode === mode.id && !isDark
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    <div className="h-8 w-full rounded border border-border/50 flex flex-col gap-0.5 p-1" style={{ backgroundColor: "#f5f5f5" }}>
                      <div
                        className="flex-1 rounded-sm border border-border/30"
                        style={{ backgroundColor: previewColors[mode.id] }}
                      />
                      <div
                        className="flex-1 rounded-sm border border-border/30"
                        style={{ backgroundColor: previewColors[mode.id] }}
                      />
                    </div>
                    <span className="text-[9px] font-medium text-foreground leading-tight text-center">
                      {mode.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <p className="mt-4 text-[10px] text-muted-foreground leading-relaxed border-t border-border pt-3">
            To make permanent, update CSS variables in{" "}
            <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[10px]">
              globals.css
            </code>
          </p>
        </div>
      )}
    </div>
  )
}
