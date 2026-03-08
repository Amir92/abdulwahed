"use client"

import { Check, Award, Droplets, Zap, Eye, Settings, Shield } from "lucide-react"

const features = [
  {
    icon: Eye,
    title: "5-Stop Image Stabilization",
    description:
      "Shoot handheld in low light with confidence. The optical IS compensates for camera shake, giving you up to 5 stops of stabilization -- or up to 8 stops when paired with an IBIS-equipped body like the EOS R5 or R6.",
    image: "/images/aplus/feature-is.jpg",
  },
  {
    icon: Zap,
    title: "Nano USM Autofocus",
    description:
      "Blazing-fast, near-silent focusing powered by Canon's Nano USM motor. Track moving subjects with precision during weddings, events, or documentary work. Minimal focus breathing makes it ideal for video.",
    image: "/images/aplus/feature-af.jpg",
  },
  {
    icon: Droplets,
    title: "Professional Build Quality",
    description:
      "Weather-sealed against dust and moisture with fluorine coatings on front and rear elements. Take it from the desert heat of Riyadh to the coastal humidity of Jeddah -- this lens is built to perform everywhere.",
    image: "/images/aplus/feature-build.jpg",
  },
]

const specHighlights = [
  { label: "Aperture", value: "f/2.8", detail: "Constant across zoom range" },
  { label: "Stabilization", value: "5 Stops", detail: "Up to 8 with IBIS" },
  { label: "AF Motor", value: "Nano USM", detail: "Silent & fast" },
  { label: "Weight", value: "900g", detail: "Balanced for all-day use" },
  { label: "Sealing", value: "Full", detail: "Dust & moisture resistant" },
  { label: "Filter", value: "82mm", detail: "Standard pro size" },
]

export function AplusContent() {
  return (
    <section className="overflow-hidden">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="relative aspect-[21/9] w-full overflow-hidden">
          <img
            src="/images/aplus/hero-banner.jpg"
            alt="Canon RF 24-70mm F2.8L IS USM mounted on Canon EOS R5"
            className="h-full w-full object-cover"
            crossOrigin="anonymous"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <div className="absolute inset-0 flex items-center px-8 md:px-16">
            <div className="max-w-lg">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-px w-8 bg-red-500" />
                <span className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Canon L-Series
                </span>
              </div>
              <h2 className="text-2xl font-bold leading-tight text-white md:text-4xl lg:text-5xl text-balance">
                RF 24-70mm
                <br />
                <span className="text-red-400">F2.8L IS USM</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/80 md:text-base">
                The definitive standard zoom for Canon RF mount. Engineered for
                professionals who demand uncompromising quality from wide-angle
                to portrait focal lengths.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  24-70mm Range
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  f/2.8 Constant
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  5-Stop IS
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Spec Strip */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {specHighlights.map((spec, i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/30 hover:bg-primary/5"
          >
            <p className="text-2xl font-bold text-foreground">{spec.value}</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {spec.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {spec.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Feature Blocks - Alternating Layout */}
      <div className="mt-16 space-y-20">
        {features.map((feature, i) => (
          <div
            key={i}
            className={`flex flex-col items-center gap-8 lg:flex-row lg:gap-12 ${
              i % 2 === 1 ? "lg:flex-row-reverse" : ""
            }`}
          >
            {/* Image */}
            <div className="w-full lg:w-1/2">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  crossOrigin="anonymous"
                />
              </div>
            </div>

            {/* Content */}
            <div className="w-full lg:w-1/2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground lg:text-2xl">
                  {feature.title}
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground lg:text-base">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Sample Results - Side by Side */}
      <div className="mt-20">
        <div className="mb-8 text-center">
          <h3 className="text-2xl font-bold text-foreground">
            See The Difference
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Real-world results at different focal lengths
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="group overflow-hidden rounded-2xl border border-border">
            <div className="relative overflow-hidden">
              <img
                src="/images/aplus/sample-bokeh.jpg"
                alt="Portrait at 70mm f/2.8 showing creamy bokeh"
                className="aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                crossOrigin="anonymous"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-sm font-bold text-white">
                  70mm | f/2.8 | 1/200s
                </p>
              </div>
            </div>
            <div className="bg-card p-4">
              <h4 className="font-semibold text-foreground">
                Portrait - Creamy Bokeh
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">
                The constant f/2.8 aperture with 9 circular blades creates
                beautifully smooth, circular bokeh that isolates your subject.
              </p>
            </div>
          </div>
          <div className="group overflow-hidden rounded-2xl border border-border">
            <div className="relative overflow-hidden">
              <img
                src="/images/aplus/sample-landscape.jpg"
                alt="Saudi Arabian landscape at 24mm showing edge-to-edge sharpness"
                className="aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                crossOrigin="anonymous"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-sm font-bold text-white">
                  24mm | f/8 | 1/250s
                </p>
              </div>
            </div>
            <div className="bg-card p-4">
              <h4 className="font-semibold text-foreground">
                Landscape - Edge-to-Edge Sharp
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">
                At 24mm, the lens delivers remarkable sharpness across the
                entire frame, even in the corners.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Why L-Series Banner */}
      <div className="mt-16 overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 p-8 md:p-12">
        <div className="flex flex-col items-center gap-8 lg:flex-row">
          <div className="flex-1">
            <div className="mb-3 flex items-center gap-2">
              <Award className="h-5 w-5 text-red-400" />
              <span className="text-sm font-bold uppercase tracking-wider text-red-400">
                Canon L-Series
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white lg:text-3xl text-balance">
              Why Professionals Choose L-Series
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-gray-300 lg:text-base">
              The red ring on every L-Series lens represents Canon's highest
              standard of optical excellence. Each lens is designed, tested, and
              built to meet the demands of professional photographers worldwide.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Super UD and aspherical elements for edge-to-edge clarity",
                "Sub-wavelength structure coating reduces flare and ghosting",
                "Professional-grade weather sealing for any condition",
                "Optimized for Canon's Dual Pixel CMOS AF II system",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-gray-200"
                >
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex gap-4 lg:gap-6">
            <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <Shield className="h-6 w-6 text-red-400" />
              <p className="text-2xl font-bold text-white">3yr</p>
              <p className="text-xs text-gray-400">Warranty</p>
            </div>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <Settings className="h-6 w-6 text-red-400" />
              <p className="text-2xl font-bold text-white">21</p>
              <p className="text-xs text-gray-400">Lens Elements</p>
            </div>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <Eye className="h-6 w-6 text-red-400" />
              <p className="text-2xl font-bold text-white">8x</p>
              <p className="text-xs text-gray-400">IS + IBIS</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
