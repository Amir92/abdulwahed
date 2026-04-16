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
  RotateCcw,
  Star,
  Gift,
  Shield,
  Pencil,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Search,
  SlidersHorizontal,
  Package,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"

/* ─── Shared user data ─── */
const user = {
  name: "Ahmed Al-Rashidi",
  email: "ahmed@example.com",
  phone: "+966 55 123 4567",
  tier: "Gold",
  points: 2340,
}

/* ─── Mock orders ─── */
const allOrders = [
  {
    id: "AWH-20847",
    date: "28 Mar 2026",
    total: 4999,
    status: "delivered",
    items: [
      { name: "Canon EOS R6 Mark III", qty: 1, price: 4999, image: "/images/products/canon-r6.jpg" },
    ],
  },
  {
    id: "AWH-20831",
    date: "21 Mar 2026",
    total: 1299,
    status: "processing",
    items: [
      { name: "DeLonghi Magnifica Evo", qty: 1, price: 1299, image: "/images/products/delonghi.jpg" },
    ],
  },
  {
    id: "AWH-20804",
    date: "10 Mar 2026",
    total: 799,
    status: "cancelled",
    items: [
      { name: "Dyson V15 Detect", qty: 1, price: 799, image: "/images/products/dyson.jpg" },
    ],
  },
  {
    id: "AWH-20778",
    date: "2 Mar 2026",
    total: 2450,
    status: "delivered",
    items: [
      { name: "Sony WH-1000XM5", qty: 1, price: 1299, image: "/images/products/sony-headphones.jpg" },
      { name: "Samsung Galaxy Buds", qty: 1, price: 1151, image: "/images/products/galaxy-buds.jpg" },
    ],
  },
  {
    id: "AWH-20754",
    date: "18 Feb 2026",
    total: 3200,
    status: "delivered",
    items: [
      { name: "Nikon Z50 II Kit", qty: 1, price: 3200, image: "/images/products/nikon-z50.jpg" },
    ],
  },
  {
    id: "AWH-20731",
    date: "5 Feb 2026",
    total: 649,
    status: "shipped",
    items: [
      { name: "Philips Air Fryer XXL", qty: 1, price: 649, image: "/images/products/air-fryer.jpg" },
    ],
  },
  {
    id: "AWH-20699",
    date: "22 Jan 2026",
    total: 199,
    status: "delivered",
    items: [
      { name: "Xiaomi Robot Vacuum", qty: 1, price: 199, image: "/images/products/robot-vacuum.jpg" },
    ],
  },
]

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  delivered:  { label: "Delivered",  color: "text-green-700", bg: "bg-green-50 border-green-200",  icon: CheckCircle2 },
  processing: { label: "Processing", color: "text-blue-700",  bg: "bg-blue-50 border-blue-200",    icon: Clock },
  shipped:    { label: "Shipped",    color: "text-amber-700", bg: "bg-amber-50 border-amber-200",  icon: Truck },
  cancelled:  { label: "Cancelled",  color: "text-red-600",   bg: "bg-red-50 border-red-200",      icon: XCircle },
}

const filterTabs = ["All", "Processing", "Shipped", "Delivered", "Cancelled"]

const menuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Order History",       icon: ShoppingBag, href: "/account/orders", badge: null },
      { label: "Returns & Refunds",   icon: RotateCcw,   href: "/account/returns",    badge: null },
      { label: "Reviews",             icon: Star,        href: "#",               badge: "2 pending" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Settings",  icon: User,       href: "/account/profile",   badge: null },
      { label: "Saved Addresses",     icon: MapPin,     href: "/account/addresses", badge: null },
      { label: "Payment Methods",     icon: CreditCard, href: "/account/payment",   badge: null },
      { label: "Wishlist",            icon: Heart,      href: "/account/wishlist",  badge: "8" },
    ],
  },
  {
    title: "Preferences",
    items: [
      { label: "Notifications", icon: Bell,   href: "#", badge: "3" },
      { label: "Security",      icon: Shield, href: "#", badge: null },
    ],
  },
]

/* ─── Sidebar (same as account page) ─── */
function SidebarNav({ active }: { active: string }) {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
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

/* ─── Order Card ─── */
function OrderCard({ order }: { order: typeof allOrders[0] }) {
  const status = statusConfig[order.status]
  const StatusIcon = status.icon
  const firstItem = order.items[0]

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 hover:shadow-md transition-all">
      {/* Header row */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/30">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <p className="text-xs text-muted-foreground">Order ID</p>
            <p className="text-sm font-bold text-foreground">{order.id}</p>
          </div>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="text-sm font-medium text-foreground">{order.date}</p>
          </div>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-sm font-bold text-foreground">&#x20C1; {order.total.toLocaleString()}</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${status.color} ${status.bg}`}>
          <StatusIcon className="h-3 w-3" />
          {status.label}
        </span>
      </div>

      {/* Items preview */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {order.items.slice(0, 3).map((item, i) => (
              <div key={i} className="h-12 w-12 rounded-xl border-2 border-card bg-secondary overflow-hidden flex-shrink-0">
                <Image src={item.image} alt={item.name} width={48} height={48} className="h-full w-full object-cover" />
              </div>
            ))}
            {order.items.length > 3 && (
              <div className="h-12 w-12 rounded-xl border-2 border-card bg-secondary flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-muted-foreground">+{order.items.length - 3}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{firstItem.name}</p>
            {order.items.length > 1 && (
              <p className="text-xs text-muted-foreground">+{order.items.length - 1} more item{order.items.length > 2 ? "s" : ""}</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-secondary/20">
        <Button asChild variant="outline" style={{ minHeight: 0 }} className="h-8 flex-1 rounded-xl text-xs font-semibold border-border hover:border-primary/40">
          <a href={`/account/orders/${order.id}`}>
            <Package className="h-3.5 w-3.5 mr-1.5" />
            View Details
          </a>
        </Button>
        {order.status === "delivered" && (
          <Button asChild variant="outline" style={{ minHeight: 0 }} className="h-8 flex-1 rounded-xl text-xs font-semibold border-border hover:border-primary/40">
            <a href="#">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Return / Refund
            </a>
          </Button>
        )}
        {(order.status === "processing") && (
          <Button variant="outline" style={{ minHeight: 0 }} className="h-8 flex-1 rounded-xl text-xs font-semibold border-red-200 text-red-600 hover:bg-red-50">
            <XCircle className="h-3.5 w-3.5 mr-1.5" />
            Cancel Order
          </Button>
        )}
        {order.status === "shipped" && (
          <Button asChild variant="outline" style={{ minHeight: 0 }} className="h-8 flex-1 rounded-xl text-xs font-semibold border-border hover:border-primary/40">
            <a href="#">
              <Truck className="h-3.5 w-3.5 mr-1.5" />
              Track Order
            </a>
          </Button>
        )}
      </div>
    </div>
  )
}

/* ─── Page ─── */
export default function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOpen, setSortOpen] = useState(false)
  const [sortBy, setSortBy] = useState("Newest First")

  const sortOptions = ["Newest First", "Oldest First", "Highest Amount", "Lowest Amount"]

  const filtered = allOrders
    .filter((o) => {
      const matchFilter = activeFilter === "All" || o.status === activeFilter.toLowerCase()
      const matchSearch = searchQuery === "" || o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.items.some((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchFilter && matchSearch
    })
    .sort((a, b) => {
      if (sortBy === "Newest First") return new Date(b.date).getTime() - new Date(a.date).getTime()
      if (sortBy === "Oldest First") return new Date(a.date).getTime() - new Date(b.date).getTime()
      if (sortBy === "Highest Amount") return b.total - a.total
      if (sortBy === "Lowest Amount") return a.total - b.total
      return 0
    })

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />
      <CategoryNav />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        {/* Breadcrumb */}
        <div className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/account" className="hover:text-primary transition-colors">My Account</a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Order History</span>
        </div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Order History</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{allOrders.length} orders placed</p>
          </div>
        </div>

        <div className="flex gap-6 items-start">
          <SidebarNav active="Order History" />

          <div className="flex-1 min-w-0 space-y-4">

            {/* Search + Sort bar */}
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by order ID or product..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ minHeight: 0, height: "40px" }}
                  className="w-full rounded-xl border border-border bg-card pl-9 pr-4 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
              </div>
              <div className="relative">
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  style={{ minHeight: 0 }}
                  className="flex items-center gap-2 h-10 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground hover:border-primary/40 transition-colors"
                >
                  <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                  <span className="hidden sm:inline">{sortBy}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
                {sortOpen && (
                  <div className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl border border-border bg-card shadow-xl p-1">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setSortBy(opt); setSortOpen(false) }}
                        style={{ minHeight: 0 }}
                        className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors text-left ${
                          sortBy === opt ? "bg-primary/10 text-primary font-semibold" : "hover:bg-secondary text-foreground"
                        }`}
                      >
                        {sortBy === opt && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              {filterTabs.map((tab) => {
                const count = tab === "All" ? allOrders.length : allOrders.filter(o => o.status === tab.toLowerCase()).length
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveFilter(tab)}
                    style={{ minHeight: 0 }}
                    className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                      activeFilter === tab
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {tab}
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      activeFilter === tab ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"
                    }`}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Orders list */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                  <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground">No orders found</p>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filter</p>
                <Button asChild style={{ minHeight: 0 }} className="mt-4 h-9 rounded-xl bg-brand-gradient text-white text-xs">
                  <a href="/">Continue Shopping</a>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}

          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
