'use client'

import { useLocale, useTranslations } from "next-intl"
import { buildLoginHref } from "@/lib/i18n/auth-navigation"
import { useState, useEffect, useRef } from "react"
import { Link, usePathname } from '@/i18n/navigation'
import {
  Search, Menu, X, ChevronDown, User, Package, ShoppingCart,
  ShieldCheck, Truck, CreditCard, Award,
} from 'lucide-react'
import { CategoryMegaMenu } from '@/components/navigation/category-mega-menu'
import { CategoryMobileMenu } from '@/components/navigation/category-mobile-menu'
import { useCategoryNavigation } from '@/components/providers/category-navigation-provider'
import { getAllCategoriesLabel, getSearchFilterCategories } from '@/lib/catalog/category-tree'
import Image from 'next/image'
import { SignOutButton } from '@/components/auth/sign-out-button'
import { useCartSession } from '@/components/cart/cart-session-provider'

const SAR = "\u20C1"

const trustMessagesEn = [
  { icon: ShieldCheck, text: 'Authorized Dealer', highlight: '100% Genuine Products' },
  { icon: Truck, text: 'Free Shipping', highlight: `on orders over ${SAR} 49` },
  { icon: CreditCard, text: '4 Monthly Installments', highlight: 'with Tamara & Tabby' },
  { icon: Award, text: '3 Years Warranty', highlight: 'on selected products' },
]

const trustMessagesAr = [
  { icon: ShieldCheck, text: 'وكيل معتمد', highlight: 'منتجات أصلية 100%' },
  { icon: Truck, text: 'شحن مجاني', highlight: `للطلبات فوق ${SAR} 49` },
  { icon: CreditCard, text: '4 أقساط شهرية', highlight: 'مع تمارا وتابي' },
  { icon: Award, text: 'ضمان 3 سنوات', highlight: 'على منتجات مختارة' },
]

const eidMessage = { icon: Award, text: 'Special Discount on EID', highlight: 'Use code EID10 to get 10% discount' }

const trendingSearches = ['Canon R6 III', 'Dyson V15', 'DeLonghi Magnifica', 'Airwrap', 'Air Fryer', 'Godox LED']
const recentSearches = ['Wireless headphones', 'Nikon Z8', 'Vacuum cleaner']

function formatCartBadge(count: number): string {
  if (count <= 0) return ''
  if (count > 99) return '99+'
  return String(count)
}

export function HeaderV2() {
  const { cartCount, customer, isLoggedIn } = useCartSession()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('Header')
  const tLocale = useTranslations('LocaleSwitcher')
  const appLocale = locale === 'ar' ? 'ar' : 'en'
  const isRtl = appLocale === 'ar'
  const switchLocale = isRtl ? 'en' : 'ar'
  const categoryNavigation = useCategoryNavigation()
  const searchCategories = getSearchFilterCategories(categoryNavigation, appLocale)
  const trustMessages = isRtl ? trustMessagesAr : trustMessagesEn

  const accountHref = isLoggedIn ? '/account' : '/login'
  const accountLabel = isLoggedIn
    ? customer?.firstName?.trim() || t('account')
    : t('signIn')
  const accountSub = isLoggedIn ? t('myAccount') : t('account')
  const ordersHref = isLoggedIn ? "/account/orders" : buildLoginHref("/account/orders")
  const badgeLabel = formatCartBadge(cartCount)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCategory, setSearchCategory] = useState(() => getAllCategoriesLabel(appLocale))
  const [searchCatOpen, setSearchCatOpen] = useState(false)
  const [trustIndex, setTrustIndex] = useState(0)
  const [showEid, setShowEid] = useState(false)
  
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSearchCategory(getAllCategoriesLabel(appLocale))
  }, [appLocale])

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
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -ms-2 flex-shrink-0" aria-label={t('menu')}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 w-12">
            <div className="h-7 relative w-full">
              <Image src="/images/aw-logo.png" alt="Abdulwahed" fill className="object-contain" />
            </div>
          </Link>
          
          {/* Search Box */}
          <div className="flex-1 flex items-center" ref={searchRef}>
            <div className="relative w-full">
              <input
                type="search"
                placeholder={t('searchPlaceholderShort')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                dir={isRtl ? 'rtl' : 'ltr'}
                style={{ minHeight: 0, height: '34px' }}
                className="w-full border border-primary/20 rounded-lg bg-secondary ps-3 pe-8 text-start text-xs outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
              />
              <button type="button" aria-label={t('searchPlaceholderShort')} className="absolute end-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex items-center gap-4 px-6 py-3 max-w-[1440px] mx-auto">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <div className="h-10 w-auto relative" style={{ width: "120px" }}>
              <Image src="/images/aw-logo.png" alt="Abdulwahed" fill className="object-contain" />
            </div>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 relative" ref={searchRef}>
            <div className="relative flex" dir={isRtl ? 'rtl' : 'ltr'}>
              <button type="button" onClick={() => setSearchCatOpen(!searchCatOpen)} className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-s-xl border-2 border-e-0 border-primary/20 bg-secondary px-3 text-xs font-medium hover:bg-secondary/80">
                {searchCategory}
                <ChevronDown className="h-3 w-3 shrink-0" />
              </button>
              {searchCatOpen && (
                <div className="absolute start-0 top-full z-50 mt-1 max-h-72 w-52 overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-xl">
                  {searchCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setSearchCategory(cat); setSearchCatOpen(false) }}
                      className={`flex w-full rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                        cat === searchCategory ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
              <div className="relative min-w-0 flex-1">
                <input
                  type="search"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="h-10 w-full border-y-2 border-primary/20 bg-card px-4 text-start text-sm outline-none transition-all focus:border-primary"
                />
              </div>
              <button type="button" aria-label={t('searchPlaceholder')} className="flex shrink-0 items-center justify-center rounded-e-xl bg-brand-gradient px-5 text-white hover:opacity-90">
                <Search className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Search Dropdown */}
            {searchFocused && (
              <div className="absolute inset-x-0 top-full z-50 mt-1 rounded-2xl border border-border bg-card p-4 shadow-2xl">
                <div className="mb-4">
                  <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {t('recent')}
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

                <div>
                  <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                    {t('trending')}
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {trendingSearches.map((t, i) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => { setSearchQuery(t); setSearchFocused(false) }}
                        className="flex items-center gap-3 text-start text-sm text-foreground transition-colors hover:text-primary"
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
            <Link href={accountHref} className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <User className="h-4 w-4" />
              <div className="leading-none hidden xl:block">
                <p className="text-[10px] text-muted-foreground">{accountSub}</p>
                <p className="text-xs font-bold truncate max-w-[88px]">{accountLabel}</p>
              </div>
            </Link>

            <Link href={ordersHref} className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <Package className="h-4 w-4" />
              <span className="hidden xl:inline text-xs font-bold">{t('orders')}</span>
            </Link>

            <Link
              href={pathname}
              locale={switchLocale}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary"
              aria-label={isRtl ? tLocale('en') : tLocale('ar')}
            >
              {isRtl ? (
                <>
                  <span className="text-base leading-none" aria-hidden>🇬🇧</span>
                  <span className="text-xs font-bold">{tLocale('en')}</span>
                </>
              ) : (
                <>
                  <Image src="/images/saudi-flag.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                  <span className="text-xs font-bold">{tLocale('ar')}</span>
                </>
              )}
            </Link>

            {/* Cart - last */}
            <Link href="/cart" className="relative flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-secondary text-sm">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden xl:inline text-xs font-bold">{t('cart')}</span>
              {badgeLabel ? (
                <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gradient px-0.5 text-[9px] font-bold text-white">
                  {badgeLabel}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <CategoryMegaMenu scrolled={scrolled} />
      </header>

      {/* SEARCH SUGGESTIONS - Mobile only, shown when search is focused */}
      {searchFocused && (
        <div className="md:hidden fixed top-14 inset-x-0 z-30 max-h-96 overflow-y-auto border-b border-border bg-card px-4 py-4 shadow-xl">
          {/* Recent */}
          <div className="mb-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{t('recent')}</p>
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
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-primary">{t('trending')}</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {trendingSearches.map((t, i) => (
                <button
                  key={t}
                  onClick={() => { setSearchQuery(t); setSearchFocused(false) }}
                  className="flex items-center gap-2.5 text-start text-sm text-foreground transition-colors hover:text-primary"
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
          <div className="absolute start-0 top-0 bottom-0 w-72 bg-card shadow-lg overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Menu Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <span className="font-bold text-lg">{t('menu')}</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Categories */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-2">{t('categories')}</label>
                <CategoryMobileMenu onNavigate={() => setMobileMenuOpen(false)} />
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <Link
                  href={accountHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm"
                >
                  <User className="h-4 w-4" />
                  {isLoggedIn ? accountLabel : t('signIn')}
                </Link>
                <Link
                  href={ordersHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm"
                >
                  <Package className="h-4 w-4" />
                  {t('myOrders')}
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {t('cart')}
                  {badgeLabel ? (
                    <span className="ms-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white">
                      {badgeLabel}
                    </span>
                  ) : null}
                </Link>

                <Link
                  href={pathname}
                  locale={switchLocale}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm"
                  aria-label={isRtl ? tLocale('en') : tLocale('ar')}
                >
                  {isRtl ? (
                    <>
                      <span className="text-base leading-none" aria-hidden>🇬🇧</span>
                      <span className="font-medium">{tLocale('en')}</span>
                    </>
                  ) : (
                    <>
                      <Image src="/images/saudi-flag.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                      <span className="font-medium">{tLocale('ar')}</span>
                    </>
                  )}
                </Link>

                {isLoggedIn ? (
                  <SignOutButton
                    label={t('logout')}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary text-sm text-red-600"
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
