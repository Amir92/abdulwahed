"use client"

import { useState, useEffect, useRef } from "react"
import {
  Search, Heart, ShoppingCart, MapPin, Menu, X, TrendingUp, Clock, ArrowRight,
  ChevronDown, ChevronRight, User, Package, LayoutGrid, Camera, Coffee, Wind,
  Scissors, Lamp, UtensilsCrossed, Gamepad2, Shirt, Trash2,
  ShieldCheck, Truck, CreditCard, Award,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

/* ── Trust messages that rotate in the top bar ── */
const trustMessages = [
  { icon: ShieldCheck, text: "Authorized Dealer", highlight: "100% Genuine Products" },
  { icon: Truck, text: "Free Shipping", highlight: "on orders over SAR 49" },
  { icon: CreditCard, text: "4 Monthly Installments", highlight: "with Tamara & Tabby" },
  { icon: Award, text: "3 Years Warranty", highlight: "on selected products" },
]

const eidMessage = { icon: Award, text: "Special Discount on EID", highlight: "Use code EID10 to get 10% discount" }

const megaCategories = [
  { name: "Cameras & Photography", icon: Camera, href: "/cameras", count: 284, featured: true },
  { name: "Coffee Machines", icon: Coffee, href: "#", count: 156 },
  { name: "Vacuum Cleaners", icon: Wind, href: "#", count: 93 },
  { name: "Personal Care", icon: Scissors, href: "#", count: 211 },
  { name: "Home Lighting", icon: Lamp, href: "#", count: 178 },
  { name: "Kitchen Appliances", icon: UtensilsCrossed, href: "#", count: 324 },
  { name: "Gaming & Accessories", icon: Gamepad2, href: "#", count: 87 },
  { name: "Garment Care", icon: Shirt, href: "#", count: 64 },
]

const navCategories = [
  { name: "Cameras", href: "/cameras" },
  { name: "Hand Blender", href: "#" },
  { name: "Coffee Machines", href: "#" },
  { name: "Vacuum Cleaners", href: "#" },
  { name: "Personal Care", href: "#" },
  { name: "Home Lighting", href: "#" },
  { name: "Garment Care", href: "#" },
  { name: "Air Fryer", href: "#" },
  { name: "Kitchen Machine", href: "#" },
]

const searchCategories = ["All Categories", "Cameras", "Coffee Machines", "Vacuum Cleaners", "Kitchen", "Personal Care"]

const trendingSearches = ["Canon R6 III", "Dyson V15", "DeLonghi Magnifica", "Airwrap", "Air Fryer", "Godox LED"]
const recentSearches = ["Wireless headphones", "Nikon Z8", "Vacuum cleaner"]

const cartItems = [
  { name: "Canon EOS R6 II Body", price: 4999, image: "/images/brands/canon-r6mk2.jpg" },
  { name: "Canon RF 24-70mm f/2.8L", price: 8499, image: "/images/brands/canon-rf2470.jpg" },
]

const cities = ["Riyadh", "Jeddah", "Dammam", "Makkah", "Madinah", "Khobar"]

export function HeaderV2() {
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchCategory, setSearchCategory] = useState("All Categories")
  const [searchCatOpen, setSearchCatOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState("Riyadh")
  const [trustIndex, setTrustIndex] = useState(0)
  const [showEid, setShowEid] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("English")
  const searchRef = useRef<HTMLDivElement>(null)
  const cartRef = useRef<HTMLDivElement>(null)
  const cityRef = useRef<HTMLDivElement>(null)
  const languageRef = useRef<HTMLDivElement>(null)

  /* Rotate trust messages and toggle EID message */
  useEffect(() => {
    const timer = setInterval(() => {
      setTrustIndex((prev) => (prev + 1) % trustMessages.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  /* Toggle EID message every 7 seconds (cycles between regular and EID) */
  useEffect(() => {
    const eidTimer = setInterval(() => {
      setShowEid((prev) => !prev)
    }, 7000)
    return () => clearInterval(eidTimer)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
        setSearchCatOpen(false)
      }
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) setCartOpen(false)
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) setCityOpen(false)
      if (languageRef.current && !languageRef.current.contains(e.target as Node)) setLanguageOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const cartTotal = cartItems.reduce((a, b) => a + b.price, 0)
  const currentMessage = showEid ? eidMessage : trustMessages[trustIndex]
  const TrustIcon = currentMessage.icon

  return (
    <>
      {/* === ANIMATED TOP BAR with rotating trust messages === */}
      <div className="bg-brand-gradient text-white animate-gradient overflow-hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-2 lg:px-6">
          {/* Desktop: show all 4 trust messages spread across */}
          <div className="hidden items-center justify-center gap-8 lg:flex">
            {trustMessages.map((msg, i) => {
              const Icon = msg.icon
              return (
                <div key={i} className="flex items-center gap-1.5 text-xs">
                  <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="font-bold">{msg.text}</span>
                  <span className="text-white/70">{msg.highlight}</span>
                </div>
              )
            })}
          </div>
          {/* Mobile: rotate through messages with slide animation */}
          <div className="flex items-center gap-2 text-xs font-medium lg:hidden overflow-hidden h-5">
            <div className={`flex items-center gap-2 transition-all duration-500 ease-in-out ${showEid ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
              <TrustIcon className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="font-bold">{currentMessage.text}</span>
              <span className="text-white/70">{currentMessage.highlight}</span>
            </div>
            <div className={`flex items-center gap-2 absolute transition-all duration-500 ease-in-out ${!showEid ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
              <TrustIcon className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="font-bold">{currentMessage.text}</span>
              <span className="text-white/70">{currentMessage.highlight}</span>
            </div>
          </div>
        </div>
      </div>

      {/* === MAIN HEADER === */}
      <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-6">
          <div className="flex items-center gap-3 py-3 lg:gap-5">
            {/* Mobile menu toggle */}
            <button className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu">
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Logo */}
            <a href="/" className="flex-shrink-0">
              <Image src="/images/aw-logo.png" alt="Abdulwahed" width={120} height={40} className="h-9 w-auto" />
            </a>

            {/* Deliver to */}
            <div className="relative hidden lg:block" ref={cityRef}>
              <button
                onClick={() => setCityOpen(!cityOpen)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-secondary"
              >
                <MapPin className="h-4 w-4 text-primary" />
                <div className="leading-none">
                  <p className="text-[10px] text-muted-foreground">Deliver to</p>
                  <p className="text-xs font-bold text-foreground">{selectedCity}</p>
                </div>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </button>
              {cityOpen && (
                <div className="absolute left-0 top-full z-50 mt-1 w-44 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                  {cities.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setSelectedCity(c); setCityOpen(false) }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                        c === selectedCity ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Bar with category dropdown */}
            <div className="hidden flex-1 lg:block" ref={searchRef}>
              <div className="relative flex">
                <button
                  onClick={() => setSearchCatOpen(!searchCatOpen)}
                  className="flex items-center gap-1 rounded-l-xl border-2 border-r-0 border-primary/20 bg-secondary px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/80"
                >
                  {searchCategory === "All Categories" ? "All" : searchCategory}
                  <ChevronDown className="h-3 w-3" />
                </button>
                {searchCatOpen && (
                  <div className="absolute left-0 top-full z-50 mt-1 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                    {searchCategories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => { setSearchCategory(cat); setSearchCatOpen(false) }}
                        className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                          cat === searchCategory ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-secondary"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search for cameras, coffee machines, and more..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    className="h-10 w-full border-2 border-primary/20 bg-card px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
                <button className="flex items-center justify-center rounded-r-xl bg-brand-gradient px-5 text-white transition-all hover:opacity-90">
                  <Search className="h-4 w-4" />
                </button>

                {/* Search dropdown */}
                {searchFocused && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-border bg-card p-4 shadow-2xl">
                    {searchQuery ? (
                      <div>
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {'Results for "' + searchQuery + '"'}
                        </p>
                        <div className="space-y-1">
                          {trendingSearches
                            .filter((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
                            .slice(0, 4)
                            .map((result) => (
                              <a key={result} href="#" className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-secondary">
                                <Search className="h-4 w-4 text-muted-foreground" />
                                <span className="flex-1 text-sm">{result}</span>
                                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:opacity-100" />
                              </a>
                            ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {recentSearches.length > 0 && (
                          <div>
                            <div className="mb-2 flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Recent</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {recentSearches.map((s) => (
                                <button key={s} onClick={() => setSearchQuery(s)} className="rounded-full bg-secondary px-3 py-1.5 text-sm transition-colors hover:bg-primary hover:text-white">
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div>
                          <div className="mb-2 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-primary" />
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Trending</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {trendingSearches.map((s, i) => (
                              <button key={s} onClick={() => setSearchQuery(s)} className="group flex items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-secondary">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">{i + 1}</span>
                                <span className="text-sm transition-colors group-hover:text-primary">{s}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1 lg:gap-1.5">
              <a href="#" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-secondary lg:flex">
                <User className="h-4 w-4 text-muted-foreground" />
                <div className="leading-none">
                  <p className="text-[10px] text-muted-foreground">Hello, Sign in</p>
                  <p className="text-xs font-bold text-foreground">Account</p>
                </div>
              </a>

              <a href="#" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-secondary xl:flex">
                <Package className="h-4 w-4 text-muted-foreground" />
                <div className="leading-none">
                  <p className="text-[10px] text-muted-foreground">Track</p>
                  <p className="text-xs font-bold text-foreground">Orders</p>
                </div>
              </a>

              {/* Language Switcher */}
              <div className="relative hidden xl:block" ref={languageRef}>
                <button
                  onClick={() => setLanguageOpen(!languageOpen)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-secondary"
                >
                  <Image src="/images/saudi-flag.png" alt="Language" width={18} height={18} className="h-[18px] w-[18px]" />
                  <span className="text-xs font-bold text-foreground">العربية</span>
                </button>
                {languageOpen && (
                  <div className="absolute right-0 top-full z-50 mt-1 w-40 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                    <button
                      onClick={() => { setSelectedLanguage("English"); setLanguageOpen(false) }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                        selectedLanguage === "English" ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      <span>🇬🇧</span>
                      English
                    </button>
                    <button
                      onClick={() => { setSelectedLanguage("العربية"); setLanguageOpen(false) }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                        selectedLanguage === "العربية" ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      <Image src="/images/saudi-flag.png" alt="Arabic" width={16} height={16} className="h-4 w-4" />
                      العربية
                    </button>
                  </div>
                )}
              </div>

              <Button variant="ghost" size="icon" className="group relative transition-all hover:scale-105">
                <Heart className="h-5 w-5 transition-colors group-hover:fill-red-500 group-hover:text-red-500" />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">3</span>
              </Button>

              <div className="relative" ref={cartRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="group relative transition-all hover:scale-105"
                  onMouseEnter={() => setCartOpen(true)}
                  onClick={() => setCartOpen(!cartOpen)}
                >
                  <ShoppingCart className="h-5 w-5 transition-colors group-hover:text-primary" />
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-gradient text-[9px] font-bold text-white">
                    {cartItems.length}
                  </span>
                </Button>
                {cartOpen && (
                  <div
                    className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-border bg-card shadow-2xl"
                    onMouseLeave={() => setCartOpen(false)}
                  >
                    <div className="border-b border-border p-3">
                      <p className="text-sm font-bold text-foreground">Cart ({cartItems.length} items)</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto p-3">
                      {cartItems.map((item, i) => (
                        <div key={i} className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-secondary">
                          <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-secondary/50">
                            <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground line-clamp-2">{item.name}</p>
                            <p className="mt-1 text-sm font-bold text-foreground">SAR {item.price.toLocaleString()}</p>
                          </div>
                          <button className="flex-shrink-0 text-muted-foreground transition-colors hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border p-3">
                      <div className="mb-3 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-bold text-foreground">SAR {cartTotal.toLocaleString()}</span>
                      </div>
                      <a
                        href="#"
                        className="block w-full rounded-lg bg-brand-gradient py-2.5 text-center text-sm font-bold text-white transition-all hover:opacity-90"
                      >
                        View Cart & Checkout
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile search */}
          <div className="pb-3 lg:hidden">
            <div className="relative flex">
              <input
                type="text"
                placeholder="Search products..."
                className="h-10 w-full rounded-xl border-2 border-primary/20 bg-secondary px-4 pl-10 text-sm outline-none transition-all focus:border-primary"
              />
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Bottom nav: category links + trust pills */}
          <div className="hidden items-center border-t border-border py-2 lg:flex">
            {/* Category links -- matching home-1 layout */}
            <nav className="flex items-center gap-1">
              {navCategories.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
                >
                  {link.name}
                </a>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                Authorised Dealer
              </span>
              <span className="flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-green-500" />
                Free Shipping SR49+
              </span>
            </div>
          </div>
        </div>

        {/* Mobile mega menu */}
        {mobileMenuOpen && (
          <div className="absolute left-0 right-0 top-full z-50 max-h-[70vh] overflow-y-auto border-b border-border bg-card shadow-lg lg:hidden">
            <div className="p-4">
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-secondary p-3">
                <MapPin className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-[10px] text-muted-foreground">Deliver to</p>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="bg-transparent text-sm font-bold text-foreground outline-none"
                  >
                    {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              {megaCategories.map((cat) => {
                const Icon = cat.icon
                return (
                  <a key={cat.name} href={cat.href} className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-secondary">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="flex-1 text-sm font-medium text-foreground">{cat.name}</span>
                    <span className="text-[10px] text-muted-foreground">{cat.count}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </a>
                )
              })}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
                <div className="rounded-lg bg-secondary p-2.5 text-center text-[11px] text-muted-foreground">Free Shipping 49+</div>
                <div className="rounded-lg bg-secondary p-2.5 text-center text-[11px] text-muted-foreground">Authorized Dealer</div>
                <div className="rounded-lg bg-secondary p-2.5 text-center text-[11px] text-muted-foreground">3-Year Warranty</div>
                <div className="rounded-lg bg-secondary p-2.5 text-center text-[11px] text-muted-foreground">Split with Tamara</div>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
