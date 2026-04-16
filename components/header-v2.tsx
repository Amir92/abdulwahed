'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Search, Menu, X, MapPin, ChevronDown, User, Package, ShoppingCart,
  ShieldCheck, Truck, CreditCard, Award, Home, LayoutGrid, Zap, LogOut,
  Camera, Coffee, Wind, Scissors, Lamp, UtensilsCrossed, Gamepad2, Shirt,
} from 'lucide-react'
import Image from 'next/image'

const trustMessages = [
  { icon: ShieldCheck, text: 'Authorized Dealer', highlight: '100% Genuine Products' },
  { icon: Truck, text: 'Free Shipping', highlight: 'on orders over &#x20C1; 49' },
  { icon: CreditCard, text: '4 Monthly Installments', highlight: 'with Tamara & Tabby' },
  { icon: Award, text: '3 Years Warranty', highlight: 'on selected products' },
]

const eidMessage = { icon: Award, text: 'Special Discount on EID', highlight: 'Use code EID10 to get 10% discount' }

const megaCategories = [
  { name: 'Cameras & Photography', icon: Camera, href: '/cameras', count: 284 },
  { name: 'Coffee Machines', icon: Coffee, href: '#', count: 156 },
  { name: 'Vacuum Cleaners', icon: Wind, href: '#', count: 93 },
  { name: 'Personal Care', icon: Scissors, href: '#', count: 211 },
  { name: 'Home Lighting', icon: Lamp, href: '#', count: 178 },
  { name: 'Kitchen Appliances', icon: UtensilsCrossed, href: '#', count: 324 },
]

const navCategories = [
  { name: 'Cameras', href: '/cameras' },
  { name: 'Hand Blender', href: '#' },
  { name: 'Coffee Machines', href: '#' },
  { name: 'Vacuum Cleaners', href: '#' },
  { name: 'Personal Care', href: '#' },
  { name: 'Home Lighting', href: '#' },
  { name: 'Garment Care', href: '#' },
  { name: 'Air Fryer', href: '#' },
  { name: 'Kitchen Machine', href: '#' },
  { name: 'Gaming & Acc', href: '#' },
]

const cities = ['Riyadh', 'Jeddah', 'Dammam', 'Makkah', 'Madinah', 'Khobar']
const searchCategories = ['All Categories', 'Cameras', 'Coffee Machines', 'Vacuum Cleaners', 'Kitchen', 'Personal Care']
const trendingSearches = ['Canon R6 III', 'Dyson V15', 'DeLonghi Magnifica', 'Airwrap', 'Air Fryer', 'Godox LED']
const recentSearches = ['Wireless headphones', 'Nikon Z8', 'Vacuum cleaner']

export function HeaderV2() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCategory, setSearchCategory] = useState('All Categories')
  const [searchCatOpen, setSearchCatOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState('Riyadh')
  const [trustIndex, setTrustIndex] = useState(0)
  const [showEid, setShowEid] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  
  const searchRef = useRef<HTMLDivElement>(null)
  const cityRef = useRef<HTMLDivElement>(null)
  const languageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setTrustIndex((prev) => (prev + 1) % trustMessages.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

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
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) setCityOpen(false)
      if (languageRef.current && !languageRef.current.contains(e.target as Node)) setLanguageOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const regularMessage = trustMessages[trustIndex]
  const TrustIcon = showEid ? eidMessage.icon : regularMessage.icon

  return (
    <>
      {/* TOP BAR - Hidden on mobile, only desktop */}
      <div className="hidden bg-brand-gradient animate-gradient text-white lg:block overflow-hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center px-6 py-2">
          <div className="flex items-center gap-2 text-xs font-medium overflow-hidden h-5">
            <div className={`flex items-center gap-2 transition-all duration-500 ease-in-out whitespace-nowrap ${showEid ? '-translate-x-full opacity-0' : 'translate-x-0 opacity-100'}`}>
              <TrustIcon className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="font-bold">{trustMessages[trustIndex].text}</span>
              <span className="text-white/70">{trustMessages[trustIndex].highlight}</span>
            </div>
            <div className={`flex items-center gap-2 absolute transition-all duration-500 ease-in-out whitespace-nowrap ${!showEid ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}`}>
              <TrustIcon className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="font-bold">{eidMessage.text}</span>
              <span className="text-white/70">{eidMessage.highlight}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN HEADER - 56px on mobile, sticky search only below on mobile */}
      <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
        {/* MOBILE HEADER - Logo + Search (56px) */}
        <div className="md:hidden px-3 h-14 flex items-center gap-2">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -ml-2 flex-shrink-0" aria-label="Menu">
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          
          {/* Logo */}
          <a href="/" className="flex-shrink-0 w-12">
            <div className="h-7 relative w-full">
              <Image src="/images/aw-logo.png" alt="Abdulwahed" fill className="object-contain" />
            </div>
          </a>
          
          {/* Search Box */}
          <div className="flex-1 flex items-center" ref={searchRef}>
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                style={{ minHeight: 0, height: '34px' }}
                className="w-full border border-primary/20 rounded-lg bg-secondary pl-3 pr-8 text-xs outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex items-center gap-4 px-6 py-3 max-w-[1440px] mx-auto">
          {/* Logo */}
          <a href="/" className="flex-shrink-0">
            <div className="h-10 w-auto relative" style={{ width: "120px" }}>
              <Image src="/images/aw-logo.png" alt="Abdulwahed" fill className="object-contain" />
            </div>
          </a>

          {/* City Selector */}
          <div className="relative" ref={cityRef}>
            <button onClick={() => setCityOpen(!cityOpen)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium">{selectedCity}</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            {cityOpen && (
              <div className="absolute left-0 top-full z-50 mt-1 w-40 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                {cities.map((c) => (
                  <button
                    key={c}
                    onClick={() => { setSelectedCity(c); setCityOpen(false) }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                      c === selectedCity ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="flex-1 relative" ref={searchRef}>
            <div className="relative flex">
              <button onClick={() => setSearchCatOpen(!searchCatOpen)} className="flex items-center gap-1 rounded-l-xl border-2 border-r-0 border-primary/20 bg-secondary px-3 text-xs font-medium hover:bg-secondary/80">
                {searchCategory}
                <ChevronDown className="h-3 w-3" />
              </button>
              {searchCatOpen && (
                <div className="absolute left-0 top-full z-50 mt-1 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                  {searchCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setSearchCategory(cat); setSearchCatOpen(false) }}
                      className={`flex w-full rounded-lg px-3 py-2 text-sm transition-colors ${
                        cat === searchCategory ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'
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
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  className="h-10 w-full border-2 border-primary/20 bg-card px-4 text-sm outline-none transition-all focus:border-primary"
                />
              </div>
              <button className="flex items-center justify-center rounded-r-xl bg-brand-gradient px-5 text-white hover:opacity-90">
                <Search className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Search Dropdown */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-2xl border border-border bg-card shadow-2xl p-4">
                {/* Recent */}
                <div className="mb-4">
                  <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Recent
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((r) => (
                      <button
                        key={r}
                        onClick={() => { setSearchQuery(r); setSearchFocused(false) }}
                        className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trending */}
                <div>
                  <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                    Trending
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {trendingSearches.map((t, i) => (
                      <button
                        key={t}
                        onClick={() => { setSearchQuery(t); setSearchFocused(false) }}
                        className="flex items-center gap-3 text-left text-sm text-foreground hover:text-primary transition-colors"
                      >
                        <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <a href="/account" className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <User className="h-4 w-4" />
              <div className="leading-none hidden xl:block">
                <p className="text-[10px] text-muted-foreground">Sign in</p>
                <p className="text-xs font-bold">Account</p>
              </div>
            </a>

            <a href="#" className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <Package className="h-4 w-4" />
              <span className="hidden xl:inline text-xs font-bold">Orders</span>
            </a>

            {/* Language Switcher */}
            <div className="relative" ref={languageRef}>
              <button onClick={() => setLanguageOpen(!languageOpen)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary">
                <Image src="/images/saudi-flag.png" alt="Language" width={18} height={18} className="h-[18px] w-[18px]" />
                <span className="text-xs font-bold">العربية</span>
              </button>
              {languageOpen && (
                <div className="absolute right-0 top-full z-50 mt-1 w-40 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                  <button onClick={() => { setSelectedLanguage('English'); setLanguageOpen(false) }} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${selectedLanguage === 'English' ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'}`}>
                    <span>🇬🇧</span> English
                  </button>
                  <button onClick={() => { setSelectedLanguage('العربية'); setLanguageOpen(false) }} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${selectedLanguage === 'العربية' ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'}`}>
                    <Image src="/images/saudi-flag.png" alt="Arabic" width={16} height={16} className="h-4 w-4" />
                    العربية
                  </button>
                </div>
              )}
            </div>

            {/* Cart - last */}
            <a href="/cart" className="relative flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden xl:inline text-xs font-bold">Cart</span>
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-gradient text-[9px] font-bold text-white">3</span>
            </a>
          </div>
        </div>

        {/* CATEGORY NAV BAR - Desktop only, hides on scroll */}
        <nav className={`hidden border-t border-border md:block transition-all duration-300 overflow-hidden ${scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'}`}>
          <div className="mx-auto max-w-[1440px] px-6">
            <ul className="flex items-center gap-1 overflow-x-auto py-2">
              {navCategories.map((cat, index) => (
                <li key={cat.name}>
                  <a
                    href={cat.href}
                    className="relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-foreground transition-all duration-300 hover:bg-primary/10 hover:text-primary inline-block"
                  >
                    {cat.name}
                    <span className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-brand-gradient transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* SEARCH SUGGESTIONS - Mobile only, shown when search is focused */}
      {searchFocused && (
        <div className="md:hidden fixed top-14 left-0 right-0 z-30 bg-card border-b border-border px-4 py-4 max-h-96 overflow-y-auto shadow-xl">
          {/* Recent */}
          <div className="mb-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Recent</p>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((r) => (
                <button
                  key={r}
                  onClick={() => { setSearchQuery(r); setSearchFocused(false) }}
                  className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          {/* Trending */}
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-primary">Trending</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {trendingSearches.map((t, i) => (
                <button
                  key={t}
                  onClick={() => { setSearchQuery(t); setSearchFocused(false) }}
                  className="flex items-center gap-2.5 text-left text-sm text-foreground hover:text-primary transition-colors"
                >
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE HAMBURGER MENU - Slides from left */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-card shadow-lg overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Menu Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <span className="font-bold text-lg">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* City Selector */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-2">Deliver to:</label>
                <div className="relative" ref={cityRef}>
                  <button onClick={() => setCityOpen(!cityOpen)} className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 hover:bg-secondary text-sm">
                    <MapPin className="h-4 w-4" />
                    {selectedCity}
                    <ChevronDown className="h-3 w-3 ml-auto" />
                  </button>
                  {cityOpen && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border border-border bg-card shadow-xl">
                      {cities.map((c) => (
                        <button key={c} onClick={() => { setSelectedCity(c); setCityOpen(false) }} className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-secondary ${c === selectedCity ? 'bg-primary/10 font-semibold text-primary' : ''}`}>
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-2">Categories</label>
                <div className="space-y-2">
                  {megaCategories.map((cat) => {
                    const Icon = cat.icon
                    return (
                      <a key={cat.name} href={cat.href} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{cat.name}</span>
                        <span className="text-xs text-muted-foreground">{cat.count}</span>
                      </a>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
                  <User className="h-4 w-4" />
                  Account
                </a>
                <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
                  <Package className="h-4 w-4" />
                  Track Orders
                </a>

                {/* Language Switcher in Menu */}
                <div className="relative" ref={languageRef}>
                  <button onClick={() => setLanguageOpen(!languageOpen)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
                    <Image src="/images/saudi-flag.png" alt="Language" width={18} height={18} className="h-[18px] w-[18px]" />
                    Language
                    <ChevronDown className="h-3 w-3 ml-auto" />
                  </button>
                  {languageOpen && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border border-border bg-card shadow-xl">
                      <button onClick={() => { setSelectedLanguage('English'); setLanguageOpen(false) }} className={`flex w-full items-center gap-2 px-3 py-2 text-sm ${selectedLanguage === 'English' ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'}`}>
                        <span>🇬🇧</span> English
                      </button>
                      <button onClick={() => { setSelectedLanguage('العربية'); setLanguageOpen(false) }} className={`flex w-full items-center gap-2 px-3 py-2 text-sm ${selectedLanguage === 'العربية' ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'}`}>
                        <Image src="/images/saudi-flag.png" alt="Arabic" width={16} height={16} className="h-4 w-4" />
                        العربية
                      </button>
                    </div>
                  )}
                </div>

                <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm text-red-600">
                  <LogOut className="h-4 w-4" />
                  Logout
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
