"use client"

import { useState, useEffect, useRef } from "react"
import { Search, Heart, ShoppingCart, MapPin, Menu, X, TrendingUp, Clock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const categories = [
  { name: "Cameras", href: "/cameras" },
  { name: "Hand Blender", href: "#" },
  { name: "Coffee Machines", href: "#" },
  { name: "Vacuum Cleaners", href: "#" },
  { name: "Personal Care", href: "#" },
  { name: "Home Lighting", href: "#" },
  { name: "Garment Care", href: "#" },
  { name: "Air Fryer", href: "#" },
  { name: "Kitchen Machine", href: "#" },
  { name: "Gaming & Acc", href: "#" },
]

const trendingSearches = [
  "Canon EOS R6",
  "Dyson V15",
  "PlayStation 5",
  "iPhone 16 Pro",
  "Air Fryer",
  "Coffee Machine",
]

const recentSearches = [
  "Wireless headphones",
  "Nikon camera",
  "Vacuum cleaner",
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [cartItems, setCartItems] = useState(0)
  const [showCartAnimation, setShowCartAnimation] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleAddToCart = () => {
    setCartItems(prev => prev + 1)
    setShowCartAnimation(true)
    setTimeout(() => setShowCartAnimation(false), 600)
  }

  return (
    <>
      {/* Top Bar - scrolls away naturally */}
      <div className="bg-brand-gradient text-white animate-gradient">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 text-sm lg:px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>Saudi Arabia</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:underline">Track Order</a>
            <span className="text-white/30">|</span>
            <button className="hover:underline">EN</button>
            <span className="hidden text-white/30 md:inline">|</span>
            <span className="hidden md:inline">8002440277</span>
          </div>
        </div>
      </div>

      {/* Main Header - truly sticky at top-0 */}
      <header className={`sticky top-0 z-50 bg-card border-b transition-all duration-300 ${scrolled ? 'border-border' : 'border-transparent shadow-sm'}`}>
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <a href="/" className="flex items-center">
              <img 
                src="/images/aw-logo.png" 
                alt="Abdulwahed" 
                className="h-10 w-auto"
              />
            </a>
          </div>

          {/* Search Bar */}
          <div className="hidden flex-1 max-w-2xl md:block" ref={searchRef}>
            <div className="relative">
              <div className={`absolute left-3 top-1/2 -translate-y-1/2 transition-all duration-300 ${searchFocused ? 'text-primary scale-110' : 'text-muted-foreground'}`}>
                <Search className="h-5 w-5" />
              </div>
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                className={`w-full rounded-xl border-2 bg-secondary py-5 pl-10 pr-4 transition-all duration-300 ${
                  searchFocused 
                    ? 'border-primary shadow-lg shadow-primary/20 ring-4 ring-primary/10' 
                    : 'border-transparent hover:border-primary/30'
                }`}
              />
              
              {/* Search Dropdown */}
              {searchFocused && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-xl border border-border bg-card p-4 shadow-2xl animate-scale-in z-50">
                  {searchQuery ? (
                    // Search Results
                    <div>
                      <p className="mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Results for "{searchQuery}"</p>
                      <div className="space-y-1">
                        {trendingSearches.filter(s => s.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 4).map((result, i) => (
                          <a 
                            key={i}
                            href="#"
                            className="flex items-center gap-3 rounded-lg p-2 transition-all duration-200 hover:bg-secondary group"
                          >
                            <Search className="h-4 w-4 text-muted-foreground" />
                            <span className="flex-1 text-sm">{result}</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
                          </a>
                        ))}
                        {trendingSearches.filter(s => s.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                          <p className="text-sm text-muted-foreground py-4 text-center">No results found</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Default State
                    <div className="space-y-4">
                      {/* Recent Searches */}
                      {recentSearches.length > 0 && (
                        <div>
                          <div className="mb-2 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recent</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {recentSearches.map((search, i) => (
                              <button 
                                key={i}
                                onClick={() => setSearchQuery(search)}
                                className="rounded-full bg-secondary px-3 py-1.5 text-sm transition-all duration-200 hover:bg-primary hover:text-white hover:scale-105"
                              >
                                {search}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Trending */}
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-primary" />
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Trending</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          {trendingSearches.map((search, i) => (
                            <a 
                              key={i}
                              href="#"
                              onClick={() => setSearchQuery(search)}
                              className="flex items-center gap-2 rounded-lg p-2 transition-all duration-200 hover:bg-brand-start\/10 group"
                              style={{ animationDelay: `${i * 0.05}s` }}
                            >
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                                {i + 1}
                              </span>
                              <span className="text-sm transition-colors group-hover:text-primary">{search}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="hidden transition-all duration-300 hover:scale-105 hover:text-primary md:flex">
              <span>Log in</span>
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="group relative transition-all duration-300 hover:scale-110"
              onClick={() => {
                const el = document.querySelector('.wishlist-icon')
                el?.classList.add('animate-wiggle')
                setTimeout(() => el?.classList.remove('animate-wiggle'), 500)
              }}
            >
              <Heart className="wishlist-icon h-5 w-5 transition-all duration-300 group-hover:text-red-500 group-hover:fill-red-500" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={`group relative transition-all duration-300 hover:scale-110 ${showCartAnimation ? 'animate-bounce' : ''}`}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-5 w-5 transition-colors group-hover:text-primary" />
              <span className={`absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white shadow-lg transition-transform ${showCartAnimation ? 'scale-125' : 'scale-100'}`}>
                {cartItems}
              </span>
            </Button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search"
              className="w-full rounded-lg border-2 border-primary/20 bg-secondary py-5 pl-10 pr-4"
            />
          </div>
        </div>

        {/* Categories Navigation - collapses on scroll */}
        <nav className={`hidden border-t border-border md:block transition-all duration-300 overflow-hidden ${scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'}`}>
          <div className="mx-auto max-w-[1440px] px-4 lg:px-6">
            <ul className="flex items-center gap-1 overflow-x-auto py-2">
              {categories.map((category, index) => (
                <li key={category.name} className="opacity-0 animate-fade-in" style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'forwards' }}>
                  <a
                    href={category.href}
                    className="relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-foreground transition-all duration-300 hover:bg-brand-start\/10 hover:text-primary"
                  >
                    {category.name}
                    <span className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-brand-gradient transition-transform duration-300 hover:scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute left-0 right-0 top-full z-50 border-b border-border bg-card shadow-lg md:hidden animate-slide-up">
            <ul className="divide-y divide-border">
              {categories.map((category, index) => (
                <li key={category.name} className="opacity-0 animate-slide-in-right" style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'forwards' }}>
                  <a
                    href={category.href}
                    className="block px-4 py-3 text-sm font-medium text-foreground transition-all duration-200 hover:bg-brand-start\/10 hover:pl-6 hover:text-primary"
                  >
                    {category.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>
    </>
  )
}
