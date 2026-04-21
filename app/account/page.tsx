"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { CategoryNav } from "@/components/category-nav"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import Image from "next/image"
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  LogOut,
  ChevronRight,
  Package,
  RotateCcw,
  Star,
  Gift,
  Shield,
  Pencil,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

/* ─── Mock Data ─── */
const user = {
  name: "Ahmed Al-Rashidi",
  email: "ahmed@example.com",
  phone: "+966 55 123 4567",
  avatar: null,
  memberSince: "March 2023",
  tier: "Gold",
  points: 2340,
}

const stats = [
  { label: "Orders", value: "12", icon: ShoppingBag, href: "/account/orders" },
  { label: "Wishlist", value: "8", icon: Heart, href: "/account/wishlist" },
  { label: "Addresses", value: "2", icon: MapPin, href: "/account/addresses" },
  { label: "Points", value: "2,340", icon: Gift, href: "#" },
]

const recentOrders = [
  {
    id: "AWH-20847",
    date: "28 Mar 2026",
    total: 4999,
    status: "delivered",
    items: 2,
    image: "/images/products/canon-r6.jpg",
  },
  {
    id: "AWH-20831",
    date: "21 Mar 2026",
    total: 1299,
    status: "processing",
    items: 1,
    image: "/images/products/delonghi.jpg",
  },
  {
    id: "AWH-20804",
    date: "10 Mar 2026",
    total: 799,
    status: "cancelled",
    items: 1,
    image: "/images/products/dyson.jpg",
  },
]

const menuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Order History", icon: ShoppingBag, href: "/account/orders", badge: null },
      { label: "Returns & Refunds", icon: RotateCcw, href: "/account/returns", badge: null },
      { label: "Reviews", icon: Star, href: "#", badge: "2 pending" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Settings", icon: User, href: "/account/profile", badge: null },
      { label: "Saved Addresses", icon: MapPin, href: "/account/addresses", badge: null },
      { label: "Payment Methods", icon: CreditCard, href: "/account/payment", badge: null },
      { label: "Wishlist", icon: Heart, href: "/account/wishlist", badge: "8" },
    ],
  },
  {
    title: "Preferences",
    items: [
      { label: "Notifications", icon: Bell, href: "#", badge: "3" },
      { label: "Security", icon: Shield, href: "#", badge: null },
    ],
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  delivered: { label: "Delivered", color: "text-green-600 bg-green-50", icon: CheckCircle2 },
  processing: { label: "Processing", color: "text-blue-600 bg-blue-50", icon: Clock },
  shipped: { label: "Shipped", color: "text-amber-600 bg-amber-50", icon: Truck },
  cancelled: { label: "Cancelled", color: "text-red-500 bg-red-50", icon: XCircle },
}

/* ─── Sidebar Nav ─── */
function SidebarNav({ active }: { active: string }) {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      {/* Profile card */}
      <div className="rounded-2xl border border-border bg-card p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 rounded-full bg-brand-gradient flex items-center justify-center flex-shrink-0">
            <span className="text-xl font-bold text-white">
              {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </span>
            <a href="/account/profile" className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-card border border-border">
              <Pencil className="h-2.5 w-2.5 text-muted-foreground" />
            </a>
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-foreground truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" /> {user.tier} Member
            </span>
          </div>
        </div>
        {/* Points bar */}
        <div className="mt-3 rounded-xl bg-secondary p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">Reward Points</span>
            <span className="text-[11px] font-bold text-foreground">{user.points.toLocaleString()} pts</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
            <div className="h-full rounded-full bg-brand-gradient" style={{ width: "58%" }} />
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">660 pts to Platinum</p>
        </div>
      </div>

      {/* Nav sections */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {menuSections.map((section, si) => (
          <div key={section.title}>
            {si > 0 && <div className="h-px bg-border" />}
            <div className="px-3 pt-3 pb-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
            </div>
            {section.items.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors hover:bg-secondary ${
                  active === item.label ? "bg-primary/5 text-primary font-semibold" : "text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            ))}
          </div>
        ))}
        <div className="h-px bg-border" />
        <button
          style={{ minHeight: 0 }}
          className="flex w-full items-center gap-3 px-3 py-3 text-sm text-destructive hover:bg-destructive/5 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

/* ─── Page ─── */
export default function AccountPage() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />
      <CategoryNav />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        {/* Page title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">My Account</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Welcome back, {user.name.split(" ")[0]}</p>
        </div>

        <div className="flex gap-6 items-start">
          {/* Sidebar — desktop only */}
          <SidebarNav active="Overview" />

          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-4">

            {/* Mobile profile card */}
            <div className="lg:hidden rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-brand-gradient flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-bold text-white">
                    {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.phone}</p>
                  <p className="text-xs text-muted-foreground">Member since {user.memberSince}</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                    <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" /> {user.tier} Member
                  </span>
                </div>
                <a href="/account/profile">
                  <Button variant="outline" style={{ minHeight: 0 }} className="h-8 px-3 text-xs rounded-lg">
                    Edit
                  </Button>
                </a>
              </div>
              {/* Points */}
              <div className="mt-3 rounded-xl bg-secondary p-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Reward Points</span>
                  <span className="text-xs font-bold text-foreground">{user.points.toLocaleString()} pts</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                  <div className="h-full rounded-full bg-brand-gradient" style={{ width: "58%" }} />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">660 pts to Platinum tier</p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-3">
              {stats.map((stat) => (
                <a
                  key={stat.label}
                  href={stat.href}
                  className="group flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card p-3 text-center transition-all hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-lg font-bold text-foreground leading-none">{stat.value}</p>
                  <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                </a>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h2 className="font-bold text-foreground">Recent Orders</h2>
                <a href="/account/orders" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  View all <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="divide-y divide-border">
                {recentOrders.map((order) => {
                  const status = statusConfig[order.status]
                  const StatusIcon = status.icon
                  return (
                    <a
                      key={order.id}
                      href={`/account/orders/${order.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors"
                    >
                      {/* Product thumbnail */}
                      <div className="h-12 w-12 rounded-xl overflow-hidden bg-secondary flex-shrink-0">
                        <Image
                          src={order.image}
                          alt={order.id}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-foreground">{order.id}</p>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${status.color}`}>
                            <StatusIcon className="h-2.5 w-2.5" />
                            {status.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{order.date} · {order.items} {order.items === 1 ? "item" : "items"}</p>
                        <p className="text-xs font-bold text-foreground mt-0.5">&#x20C1; {order.total.toLocaleString()}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    </a>
                  )
                })}
              </div>
            </div>

            {/* Mobile quick-links grid */}
            <div className="lg:hidden space-y-4">
              {menuSections.map((section) => (
                <div key={section.title} className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="px-4 pt-3 pb-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
                  </div>
                  <div className="divide-y divide-border">
                    {section.items.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-secondary/50 transition-colors"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary flex-shrink-0">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="flex-1 font-medium">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}

              {/* Sign out */}
              <button
                style={{ minHeight: 0 }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>

          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
