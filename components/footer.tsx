"use client"

import { Facebook, Twitter, Instagram, Youtube, Smartphone, ArrowUp } from "lucide-react"
import { useState, useEffect } from "react"
import { BottomNav } from "@/components/bottom-nav"

const footerLinks = {
  "Shop by Category": [
    "Cameras",
    "Coffee Machines",
    "Vacuum Cleaners",
    "Personal Care",
    "Home Lighting",
    "Garment Care",
    "Air Fryers",
    "Gaming",
  ],
  "Get to Know Us": [
    "About Abdulwahed",
    "Careers",
    "Contact Us",
    "Store Locations",
  ],
  "Customer Service": [
    "Help Center",
    "Returns & Refunds",
    "Shipping Info",
    "Track Your Order",
    "Warranty",
  ],
  "Payment & Delivery": [
    "Payment Methods",
    "Delivery Options",
    "Same Day Delivery",
    "Cash on Delivery",
  ],
}

export function Footer() {
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 500)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <>
      <footer className="relative bg-foreground text-background">
        {/* Scroll to Top Button */}
        <button
          onClick={scrollToTop}
          className={`hidden md:flex fixed bottom-6 right-6 z-50 rounded-full bg-brand-gradient p-3 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl ${showScrollTop ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'
            }`}
        >
          <ArrowUp className="h-5 w-5" />
        </button>

        {/* App Download Banner */}
        <div className="border-b border-background/10 bg-brand-gradient">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-5 lg:px-6 md:flex-row">
            <div className="flex items-center gap-3">
              <Smartphone className="h-8 w-8 text-white" />
              <span className="text-sm font-medium text-white">Get the App</span>
            </div>
            <div className="flex gap-3">
              <a
                href="#"
                className="rounded-lg bg-white/10 px-5 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-white/20"
              >
                App Store
              </a>
              <a
                href="#"
                className="rounded-lg bg-white/10 px-5 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-white/20"
              >
                Google Play
              </a>
            </div>
          </div>
        </div>

        {/* Main Footer */}
        <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {Object.entries(footerLinks).map(([title, links], sectionIndex) => (
              <div key={title}>
                <h4 className="mb-4 font-semibold text-background">{title}</h4>
                <ul className="space-y-2">
                  {links.map((link, linkIndex) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="group inline-flex items-center gap-1 text-sm text-background/70 transition-all duration-300 hover:translate-x-1 hover:text-background"
                      >
                        <span className="h-0 w-0 rounded-full bg-brand-gradient transition-all duration-300 group-hover:h-1.5 group-hover:w-1.5" />
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Social Links */}
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-background/10 pt-8 md:flex-row">
            <div className="flex items-center gap-4">
              <span className="text-sm text-background/70">Follow us:</span>
              <div className="flex gap-3">
                <a href="#" className="group rounded-full bg-background/10 p-2 transition-all duration-300 hover:scale-110 bg-brand-gradient-hover hover:shadow-lg">
                  <Facebook className="h-5 w-5 transition-transform group-hover:scale-110" />
                </a>
                <a href="#" className="group rounded-full bg-background/10 p-2 transition-all duration-300 hover:scale-110 bg-brand-gradient-hover hover:shadow-lg">
                  <Twitter className="h-5 w-5 transition-transform group-hover:scale-110" />
                </a>
                <a href="#" className="group rounded-full bg-background/10 p-2 transition-all duration-300 hover:scale-110 bg-brand-gradient-hover hover:shadow-lg">
                  <Instagram className="h-5 w-5 transition-transform group-hover:scale-110" />
                </a>
                <a href="#" className="group rounded-full bg-background/10 p-2 transition-all duration-300 hover:scale-110 bg-brand-gradient-hover hover:shadow-lg">
                  <Youtube className="h-5 w-5 transition-transform group-hover:scale-110" />
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 text-background/50">
              <span className="text-xs">Visa</span>
              <span className="text-xs">Mastercard</span>
              <span className="text-xs">Mada</span>
              <span className="text-xs">Apple Pay</span>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-8 text-center text-xs text-background/50">
            <p>&copy; 2026 Ahmed Abdulwahed e-commerce Co. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <BottomNav />
    </>
  )
}
