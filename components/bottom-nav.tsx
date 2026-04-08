'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Home, Grid3x3, Zap, User, ShoppingCart } from 'lucide-react'

interface BottomNavItem {
  icon: React.ReactNode
  label: string
  href: string
}

export function BottomNav() {
  const [activeTab, setActiveTab] = useState('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems: BottomNavItem[] = [
    { icon: <Home className="h-5 w-5" />, label: 'Home', href: '/' },
    { icon: <Grid3x3 className="h-5 w-5" />, label: 'Category', href: '/categories' },
    { icon: <Zap className="h-5 w-5" />, label: 'Deals', href: '/deals' },
    { icon: <User className="h-5 w-5" />, label: 'Account', href: '/account' },
    { icon: <ShoppingCart className="h-5 w-5" />, label: 'Cart', href: '/cart' },
  ]

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-border bg-background md:hidden transition-all duration-300 ${
        scrolled ? 'py-1' : 'py-2'
      }`}
      style={{ paddingBottom: `max(${scrolled ? '4px' : '8px'}, env(safe-area-inset-bottom))` }}
    >
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          onClick={() => setActiveTab(item.label.toLowerCase())}
          className={`flex flex-col items-center justify-center gap-0.5 px-4 transition-colors ${
            activeTab === item.label.toLowerCase()
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {item.icon}
          <span className={`font-medium transition-all duration-300 ${scrolled ? 'text-[9px]' : 'text-[10px]'}`}>
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  )
}
