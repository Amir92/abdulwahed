"use client"

import { useState, useMemo } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { ProductCard } from "@/components/product-card"
import {
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  X,
  Check,
  Star,
  Truck,
  Shield,
  ArrowUpDown,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const products = [
  { id: 1, name: "Canon EOS R5 Mark II", brand: "Canon", sensor: "Full Frame", resolution: "45MP", price: 16499, originalPrice: 17999, rating: 4.9, reviews: 45, image: "/images/plp/mirrorless/canon-r5ii.jpg", badge: "New", video: "8K", mount: "Canon RF" },
  { id: 2, name: "Sony Alpha A7 IV", brand: "Sony", sensor: "Full Frame", resolution: "33MP", price: 9299, originalPrice: 10499, rating: 4.8, reviews: 234, image: "/images/plp/mirrorless/sony-a7iv.jpg", badge: "Bestseller", video: "4K", mount: "Sony E" },
  { id: 3, name: "Nikon Z8", brand: "Nikon", sensor: "Full Frame", resolution: "45.7MP", price: 15499, originalPrice: 16999, rating: 4.9, reviews: 89, image: "/images/plp/mirrorless/nikon-z8.jpg", badge: "New", video: "8K", mount: "Nikon Z" },
  { id: 4, name: "Sony Alpha A7CR", brand: "Sony", sensor: "Full Frame", resolution: "61MP", price: 11999, originalPrice: 12999, rating: 4.7, reviews: 67, image: "/images/plp/mirrorless/sony-a7cr.jpg", badge: "", video: "4K", mount: "Sony E" },
  { id: 5, name: "Canon EOS R6 Mark III", brand: "Canon", sensor: "Full Frame", resolution: "24.2MP", price: 10999, originalPrice: 11499, rating: 4.8, reviews: 156, image: "/images/plp/mirrorless/canon-r6iii.jpg", badge: "New", video: "6K", mount: "Canon RF" },
  { id: 6, name: "Nikon Z50 II", brand: "Nikon", sensor: "APS-C", resolution: "20.9MP", price: 3999, originalPrice: 4499, rating: 4.6, reviews: 112, image: "/images/plp/mirrorless/nikon-z50ii.jpg", badge: "", video: "4K", mount: "Nikon Z" },
  { id: 7, name: "Fujifilm X100VI", brand: "Fujifilm", sensor: "APS-C", resolution: "40.2MP", price: 6499, originalPrice: null, rating: 4.9, reviews: 312, image: "/images/plp/mirrorless/fujifilm-x100vi.jpg", badge: "Hot", video: "6.2K", mount: "Fixed" },
  { id: 8, name: "Sony ZV-E10 II", brand: "Sony", sensor: "APS-C", resolution: "26MP", price: 3299, originalPrice: 3699, rating: 4.7, reviews: 198, image: "/images/plp/mirrorless/sony-zve10ii.jpg", badge: "Creator Pick", video: "4K", mount: "Sony E" },
  { id: 9, name: "Canon EOS R50", brand: "Canon", sensor: "APS-C", resolution: "24.2MP", price: 2999, originalPrice: 3499, rating: 4.5, reviews: 287, image: "/images/plp/mirrorless/canon-r50.jpg", badge: "Best Value", video: "4K", mount: "Canon RF" },
  { id: 10, name: "Sony Alpha A6700", brand: "Sony", sensor: "APS-C", resolution: "26MP", price: 5499, originalPrice: 5999, rating: 4.8, reviews: 178, image: "/images/plp/mirrorless/sony-a6700.jpg", badge: "", video: "4K", mount: "Sony E" },
  { id: 11, name: "Canon EOS R8", brand: "Canon", sensor: "Full Frame", resolution: "24.2MP", price: 5999, originalPrice: 6999, rating: 4.7, reviews: 145, image: "/images/plp/mirrorless/canon-r8.jpg", badge: "", video: "4K", mount: "Canon RF" },
  { id: 12, name: "Nikon Z6 III", brand: "Nikon", sensor: "Full Frame", resolution: "24.5MP", price: 9999, originalPrice: 10999, rating: 4.8, reviews: 92, image: "/images/plp/mirrorless/nikon-z6iii.jpg", badge: "New", video: "6K", mount: "Nikon Z" },
]

type SortOption = "featured" | "price-low" | "price-high" | "rating" | "newest" | "reviews"

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "newest", label: "Newest First" },
  { value: "reviews", label: "Most Reviewed" },
]

const brandOptions = ["Canon", "Sony", "Nikon", "Fujifilm"]
const sensorOptions = ["Full Frame", "APS-C"]
const priceRanges = [
  { label: "Under &#x20C1; 3,000", min: 0, max: 3000 },
  { label: "&#x20C1; 3,000 - 6,000", min: 3000, max: 6000 },
  { label: "&#x20C1; 6,000 - 10,000", min: 6000, max: 10000 },
  { label: "&#x20C1; 10,000 - 15,000", min: 10000, max: 15000 },
  { label: "Above &#x20C1; 15,000", min: 15000, max: 999999 },
]
const videoOptions = ["4K", "6K", "6.2K", "8K"]

/* ------------------------------------------------------------------ */
/*  FILTER SIDEBAR                                                     */
/* ------------------------------------------------------------------ */

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-border pb-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-2 text-sm font-semibold text-foreground"
      >
        {title}
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="mt-2 space-y-2">{children}</div>}
    </div>
  )
}

function FilterCheckbox({
  label,
  count,
  checked,
  onChange,
}: {
  label: string
  count?: number
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-sm transition-colors hover:bg-secondary/60">
      <div
        className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors ${
          checked ? "border-primary bg-primary" : "border-border"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-white" />}
      </div>
      <span className={`flex-1 ${checked ? "font-medium text-foreground" : "text-muted-foreground"}`}>
        {label}
      </span>
      {count !== undefined && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </label>
  )
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE                                                          */
/* ------------------------------------------------------------------ */

export default function MirrorlessPLP() {
  const [sortBy, setSortBy] = useState<SortOption>("featured")
  const [sortOpen, setSortOpen] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [gridCols, setGridCols] = useState(5)

  // Filter state
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedSensors, setSelectedSensors] = useState<string[]>([])
  const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<string[]>([])

  const toggleFilter = (arr: string[], val: string, setter: (v: string[]) => void) => {
    setter(arr.includes(val) ? arr.filter((i) => i !== val) : [...arr, val])
  }

  const activeFilterCount =
    selectedBrands.length + selectedSensors.length + (selectedPriceRange !== null ? 1 : 0) + selectedVideo.length

  const clearAllFilters = () => {
    setSelectedBrands([])
    setSelectedSensors([])
    setSelectedPriceRange(null)
    setSelectedVideo([])
  }

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand))
    }
    if (selectedSensors.length > 0) {
      result = result.filter((p) => selectedSensors.includes(p.sensor))
    }
    if (selectedPriceRange !== null) {
      const range = priceRanges[selectedPriceRange]
      result = result.filter((p) => p.price >= range.min && p.price <= range.max)
    }
    if (selectedVideo.length > 0) {
      result = result.filter((p) => selectedVideo.includes(p.video))
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        result.sort((a, b) => b.price - a.price)
        break
      case "rating":
        result.sort((a, b) => b.rating - a.rating)
        break
      case "reviews":
        result.sort((a, b) => b.reviews - a.reviews)
        break
      case "newest":
        result.sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0))
        break
    }

    return result
  }, [selectedBrands, selectedSensors, selectedPriceRange, selectedVideo, sortBy])

  const brandCounts = brandOptions.map((b) => ({
    name: b,
    count: products.filter((p) => p.brand === b).length,
  }))

  const sensorCounts = sensorOptions.map((s) => ({
    name: s,
    count: products.filter((p) => p.sensor === s).length,
  }))

  const renderFilters = () => (
    <div className="space-y-4">
      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          {selectedBrands.map((b) => (
            <button
              key={b}
              onClick={() => toggleFilter(selectedBrands, b, setSelectedBrands)}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {b}
              <X className="h-3 w-3" />
            </button>
          ))}
          {selectedSensors.map((s) => (
            <button
              key={s}
              onClick={() => toggleFilter(selectedSensors, s, setSelectedSensors)}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {s}
              <X className="h-3 w-3" />
            </button>
          ))}
          {selectedPriceRange !== null && (
            <button
              onClick={() => setSelectedPriceRange(null)}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {priceRanges[selectedPriceRange].label}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedVideo.map((v) => (
            <button
              key={v}
              onClick={() => toggleFilter(selectedVideo, v, setSelectedVideo)}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {v}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            onClick={clearAllFilters}
            className="text-xs font-medium text-red-500 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      <FilterSection title="Brand">
        {brandCounts.map((b) => (
          <FilterCheckbox
            key={b.name}
            label={b.name}
            count={b.count}
            checked={selectedBrands.includes(b.name)}
            onChange={() => toggleFilter(selectedBrands, b.name, setSelectedBrands)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Sensor Size">
        {sensorCounts.map((s) => (
          <FilterCheckbox
            key={s.name}
            label={s.name}
            count={s.count}
            checked={selectedSensors.includes(s.name)}
            onChange={() => toggleFilter(selectedSensors, s.name, setSelectedSensors)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Price Range">
        {priceRanges.map((range, idx) => (
          <FilterCheckbox
            key={range.label}
            label={range.label}
            checked={selectedPriceRange === idx}
            onChange={() => setSelectedPriceRange(selectedPriceRange === idx ? null : idx)}
          />
        ))}
      </FilterSection>

      <FilterSection title="Video Resolution">
        {videoOptions.map((v) => (
          <FilterCheckbox
            key={v}
            label={v}
            count={products.filter((p) => p.video === v).length}
            checked={selectedVideo.includes(v)}
            onChange={() => toggleFilter(selectedVideo, v, setSelectedVideo)}
          />
        ))}
      </FilterSection>
    </div>
  )

  const gridColsClass =
    gridCols === 3
      ? "grid-cols-2 sm:grid-cols-3"
      : gridCols === 4
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
      : gridCols === 5
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"

  return (
    <>
      <Header />

      <main className="min-h-screen bg-background">
        {/* Breadcrumb */}
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-4 py-3 text-sm lg:px-6">
            <a href="/" className="text-muted-foreground hover:text-primary transition-colors">Home</a>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            <a href="/cameras" className="text-muted-foreground hover:text-primary transition-colors">Cameras</a>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            <span className="font-medium text-foreground">Mirrorless Cameras</span>
          </div>
        </div>

        {/* Page Header */}
        <div className="border-b border-border bg-card">
          <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6">
            <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Mirrorless Cameras</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground leading-relaxed">
              Compact bodies with cutting-edge autofocus, stunning image quality, and up to 8K video. The future of photography from Canon, Sony, Nikon, and Fujifilm.
            </p>
            {/* Quick trust badges */}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-primary" /> Authorized Dealer</span>
              <span className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-primary" /> Free Shipping over &#x20C1; 500</span>
              <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-primary" /> 3-Year Warranty</span>
            </div>
          </div>
        </div>

        {/* Quick Price Range Filters */}
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-3 lg:px-6 scrollbar-none">
            <span className="flex-shrink-0 text-xs font-semibold text-muted-foreground">Quick Filter:</span>
            {priceRanges.map((range, idx) => (
              <button
                key={range.label}
                onClick={() => setSelectedPriceRange(selectedPriceRange === idx ? null : idx)}
                className={`flex-shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedPriceRange === idx
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {range.label}
              </button>
            ))}
            {sensorOptions.map((s) => (
              <button
                key={s}
                onClick={() => toggleFilter(selectedSensors, s, setSelectedSensors)}
                className={`flex-shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedSensors.includes(s)
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6">
          <div className="flex gap-6">

            {/* Desktop Sidebar Filters */}
            <aside className="hidden w-60 flex-shrink-0 lg:block">
              <div className="sticky top-[120px]">
                <div className="flex items-center justify-between pb-4">
                  <h2 className="text-sm font-bold text-foreground">Filters</h2>
                  {activeFilterCount > 0 && (
                    <button onClick={clearAllFilters} className="text-xs text-primary hover:underline">
                      Clear all ({activeFilterCount})
                    </button>
                  )}
                </div>
                {renderFilters()}
              </div>
            </aside>

            {/* Product Grid Area */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Mobile Filter Toggle */}
                  <button
                    onClick={() => setMobileFiltersOpen(true)}
                    className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{filteredProducts.length}</span>{" "}
                    {filteredProducts.length === 1 ? "camera" : "cameras"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Sort Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setSortOpen(!sortOpen)}
                      className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/50"
                    >
                      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="hidden sm:inline">{sortOptions.find((s) => s.value === sortBy)?.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    {sortOpen && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setSortOpen(false)} />
                        <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-lg border border-border bg-card py-1 shadow-xl">
                          {sortOptions.map((opt) => (
                            <button
                              key={opt.value}
                              onClick={() => { setSortBy(opt.value); setSortOpen(false) }}
                              className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors ${
                                sortBy === opt.value
                                  ? "bg-primary/5 font-medium text-primary"
                                  : "text-foreground hover:bg-secondary/50"
                              }`}
                            >
                              {sortBy === opt.value && <Check className="h-3.5 w-3.5" />}
                              <span className={sortBy === opt.value ? "" : "pl-5"}>{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Grid Toggle - desktop only */}
                  <div className="hidden items-center gap-1 rounded-lg border border-border p-1 lg:flex">
                    {[3, 4, 5, 6].map((cols) => (
                      <button
                        key={cols}
                        onClick={() => setGridCols(cols)}
                        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          gridCols === cols ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {cols}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Product Grid */}
              {/* Active Filters Bar - shown above grid */}
              {activeFilterCount > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
                  <span className="text-xs font-semibold text-muted-foreground">Active:</span>
                  {selectedBrands.map((b) => (
                    <button
                      key={b}
                      onClick={() => toggleFilter(selectedBrands, b, setSelectedBrands)}
                      className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                    >
                      {b}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedSensors.map((s) => (
                    <button
                      key={s}
                      onClick={() => toggleFilter(selectedSensors, s, setSelectedSensors)}
                      className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                    >
                      {s}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedPriceRange !== null && (
                    <button
                      onClick={() => setSelectedPriceRange(null)}
                      className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                    >
                      {priceRanges[selectedPriceRange].label}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {selectedVideo.map((v) => (
                    <button
                      key={v}
                      onClick={() => toggleFilter(selectedVideo, v, setSelectedVideo)}
                      className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                    >
                      {v} Video
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  <button
                    onClick={clearAllFilters}
                    className="ml-auto text-xs font-medium text-red-500 hover:underline"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {filteredProducts.length > 0 ? (
                <div className={`grid gap-3 ${gridColsClass}`}>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      name={product.name}
                      price={product.price}
                      originalPrice={product.originalPrice ?? undefined}
                      rating={product.rating}
                      reviews={product.reviews}
                      image={product.image}
                      badge={product.badge || undefined}
                      specs={[product.sensor, product.resolution, product.video]}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                    <SlidersHorizontal className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">No cameras found</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Try adjusting your filters to see more results.</p>
                  <button
                    onClick={clearAllFilters}
                    className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {/* Bottom Info */}
              {filteredProducts.length > 0 && (
                <div className="mt-8 rounded-xl border border-border bg-card p-5">
                  <h3 className="text-sm font-bold text-foreground">About Mirrorless Cameras</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Mirrorless cameras have revolutionized photography by removing the optical mirror mechanism found in DSLRs, resulting in smaller, lighter bodies without sacrificing image quality. With electronic viewfinders, advanced autofocus systems powered by AI subject detection, and video capabilities up to 8K, mirrorless cameras are the preferred choice for both photographers and videographers. Leading brands like Canon (EOS R system), Sony (Alpha series), Nikon (Z series), and Fujifilm (X and GFX systems) offer mirrorless cameras for every skill level and budget.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <Newsletter />
      </main>

      <Footer />

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-card animate-in slide-in-from-bottom duration-300">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-3">
              <h2 className="text-base font-bold text-foreground">
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </h2>
              <button onClick={() => setMobileFiltersOpen(false)} className="rounded-full p-1.5 hover:bg-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 py-4">{renderFilters()}</div>
            <div className="sticky bottom-0 flex items-center gap-3 border-t border-border bg-card px-4 py-3">
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground"
                >
                  Clear all
                </button>
              )}
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 rounded-lg bg-brand-gradient px-4 py-2.5 text-sm font-medium text-white"
              >
                Show {filteredProducts.length} cameras
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
