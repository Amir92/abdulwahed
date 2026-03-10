'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Home, Grid3x3, Zap, User, ShoppingCart } from 'lucide-react'

interface BottomNavItem {
  icon: React.ReactNode
  label: string
  href: string
  isActive?: boolean
}

export function BottomNav() {
  const [activeTab, setActiveTab] = useState('home')

  const navItems: BottomNavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: 'Home', href: '/' },
    { icon: <Grid3x3 className="h-6 w-6" />, label: 'Category', href: '/categories' },
    { icon: <Zap className="h-6 w-6" />, label: 'Deals', href: '/deals' },
    { icon: <User className="h-6 w-6" />, label: 'Account', href: '/account' },
    { icon: <ShoppingCart className="h-6 w-6" />, label: 'Cart', href: '/cart' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-[80px] items-center justify-around border-t border-border bg-background md:hidden safe-area-inset-bottom">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          onClick={() => setActiveTab(item.label.toLowerCase())}
          className={`flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors ${
            activeTab === item.label.toLowerCase()
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {item.icon}
          <span className="text-[10px] font-medium">{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}
