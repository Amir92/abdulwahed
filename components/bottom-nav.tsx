'use client'

import { useState, useEffect } from 'react'
import { Link } from '@/i18n/navigation'
import { Home, Grid3x3, Zap, User, ShoppingCart } from 'lucide-react'
import { useCartSession } from '@/components/cart/cart-session-provider'

interface BottomNavItem {
  icon: React.ReactNode
  label: string
  href: string
  badge?: string
}

function formatCartBadge(count: number): string {
  if (count <= 0) return ''
  if (count > 99) return '99+'
  return String(count)
}

export function BottomNav() {
  const { cartCount, isLoggedIn } = useCartSession()
  const badgeLabel = formatCartBadge(cartCount)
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
    { icon: <User className="h-5 w-5" />, label: 'Account', href: isLoggedIn ? '/account' : '/login' },
    { icon: <ShoppingCart className="h-5 w-5" />, label: 'Cart', href: '/cart', badge: badgeLabel },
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
          className={`relative flex flex-col items-center justify-center gap-0.5 px-4 transition-colors ${
            activeTab === item.label.toLowerCase()
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <span className="relative">
            {item.icon}
            {item.badge ? (
              <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand-gradient px-0.5 text-[8px] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
          </span>
          <span className={`font-medium transition-all duration-300 ${scrolled ? 'text-[9px]' : 'text-[10px]'}`}>
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  )
}
