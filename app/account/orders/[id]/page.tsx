"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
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
  Star,
  Gift,
  Shield,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Package,
  Download,
  RotateCcw,
  PhoneCall,
  AlertCircle,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"

/* ─── Shared sidebar nav ─── */
const navItems = [
  { label: "Dashboard", href: "/account", icon: User },
  { label: "My Orders", href: "/account/orders", icon: ShoppingBag },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Payment Methods", href: "/account/payment", icon: CreditCard },
  { label: "Notifications", href: "/account/notifications", icon: Bell },
  { label: "Loyalty & Rewards", href: "/account/rewards", icon: Gift },
  { label: "Security", href: "/account/security", icon: Shield },
]

const user = {
  name: "Ahmed Al-Rashidi",
  email: "ahmed@example.com",
  tier: "Gold",
  points: 2340,
}

/* ─── Mock order data ─── */
const order = {
  id: "AWH-20847",
  date: "28 Mar 2026",
  placedAt: "28 Mar 2026, 3:42 PM",
  estimatedDelivery: "2 Apr 2026",
  status: "shipped",
  paymentMethod: "Credit Card (•••• 4521)",
  paymentStatus: "Paid",
  subtotal: 5248,
  discount: 249,
  coupon: "EID10",
  couponDiscount: 500,
  delivery: 0,
  total: 4499,
  address: {
    name: "Ahmed Al-Rashidi",
    phone: "+966 55 123 4567",
    line1: "Villa 12, Al-Nakheel District",
    line2: "Riyadh, 11564, Saudi Arabia",
  },
  items: [
    {
      id: 1,
      name: "Canon EOS R6 Mark III Body",
      variant: "Black",
      sku: "CNE-R6M3-BLK",
      qty: 1,
      price: 4999,
      originalPrice: 5248,
      image: "/images/products/canon-r6.jpg",
    },
    {
      id: 2,
      name: "Canon LP-E6NH Battery Pack",
      variant: null,
      sku: "CNE-LPE6NH",
      qty: 2,
      price: 125,
      originalPrice: 125,
      image: "/images/products/canon-r6.jpg",
    },
  ],
  tracking: [
    { label: "Order Placed", date: "28 Mar 2026, 3:42 PM", done: true },
    { label: "Payment Confirmed", date: "28 Mar 2026, 3:45 PM", done: true },
    { label: "Packed & Dispatched", date: "29 Mar 2026, 10:15 AM", done: true },
    { label: "Out for Delivery", date: "31 Mar 2026", done: false, active: true },
    { label: "Delivered", date: "Expected: 2 Apr 2026", done: false },
  ],
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  processing: { label: "Processing", color: "bg-amber-100 text-amber-700", icon: <Clock className="h-3.5 w-3.5" /> },
  shipped:    { label: "Shipped",    color: "bg-blue-100 text-blue-700",   icon: <Truck className="h-3.5 w-3.5" /> },
  delivered:  { label: "Delivered",  color: "bg-green-100 text-green-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  cancelled:  { label: "Cancelled",  color: "bg-red-100 text-red-700",     icon: <XCircle className="h-3.5 w-3.5" /> },
}

function SidebarNav() {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      <div className="rounded-2xl border border-border bg-card overflow-hidden sticky top-24">
        {/* Profile */}
        <div className="p-5 border-b border-border bg-primary/5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-brand-gradient flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-foreground truncate">{user.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">{user.tier}</span>
                <span className="text-[10px] text-muted-foreground">{user.points.toLocaleString()} pts</span>
              </div>
            </div>
          </div>
        </div>
        {/* Nav */}
        <nav className="p-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = item.href === "/account/orders"
            return (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                  active ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
              </a>
            )
          })}
          <div className="mt-1 border-t border-border pt-1">
            <a href="/login" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-all">
              <LogOut className="h-4 w-4" />
              Sign Out
            </a>
          </div>
        </nav>
      </div>
    </aside>
  )
}

export default function OrderDetailPage() {
  const [copied, setCopied] = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [showReturn, setShowReturn] = useState(false)
  const [returnReason, setReturnReason] = useState("")
  const [cancelReason, setCancelReason] = useState("")
  const [submitted, setSubmitted] = useState<"cancel" | "return" | null>(null)

  const cfg = statusConfig[order.status]

  function copyOrderId() {
    navigator.clipboard.writeText(order.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <HeaderV2 />
      <main className="mx-auto max-w-7xl px-4 py-6 pb-28 md:pb-8">

        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/account" className="hover:text-foreground transition-colors">Account</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <a href="/account/orders" className="hover:text-foreground transition-colors">My Orders</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium">{order.id}</span>
        </div>

        <div className="flex gap-6">
          <SidebarNav />

          <div className="flex-1 min-w-0 space-y-4">

            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <a href="/account/orders" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </a>
                  <span className="text-muted-foreground">/</span>
                  <h1 className="text-lg font-bold text-foreground">Order {order.id}</h1>
                  <button onClick={copyOrderId} style={{ minHeight: 0 }} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Placed on {order.placedAt}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.color}`}>
                  {cfg.icon} {cfg.label}
                </span>
                <Button
                  asChild
                  variant="outline"
                  style={{ minHeight: 0 }}
                  className="h-8 gap-1.5 rounded-full text-xs px-3"
                >
                  <a href="#">
                    <Download className="h-3.5 w-3.5" />
                    Invoice
                  </a>
                </Button>
              </div>
            </div>

            {/* Tracking timeline */}
            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <h2 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Order Tracking
                <span className="ml-auto text-xs font-normal text-muted-foreground">
                  Est. delivery: {order.estimatedDelivery}
                </span>
              </h2>
              <div className="relative">
                {order.tracking.map((step, i) => (
                  <div key={i} className="flex gap-4 relative">
                    {/* Line */}
                    {i < order.tracking.length - 1 && (
                      <div className={`absolute left-[11px] top-6 w-0.5 h-full -translate-x-1/2 ${step.done ? "bg-primary" : "bg-border"}`} />
                    )}
                    {/* Dot */}
                    <div className="flex-shrink-0 relative z-10">
                      <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        step.done
                          ? "bg-primary border-primary"
                          : step.active
                          ? "bg-card border-primary animate-pulse"
                          : "bg-card border-border"
                      }`}>
                        {step.done && <Check className="h-3 w-3 text-white" />}
                        {step.active && <div className="h-2 w-2 rounded-full bg-primary" />}
                      </div>
                    </div>
                    {/* Content */}
                    <div className={`pb-5 flex-1 ${i === order.tracking.length - 1 ? "pb-0" : ""}`}>
                      <p className={`text-sm font-semibold ${step.done || step.active ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.label}
                        {step.active && (
                          <span className="ml-2 text-[10px] font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5">In Progress</span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{step.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Order items */}
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 md:col-span-2">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4 text-primary" />
                  Items ({order.items.length})
                </h2>
                <div className="divide-y divide-border">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/50">
                        <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground leading-snug">{item.name}</p>
                        {item.variant && <p className="text-xs text-muted-foreground mt-0.5">{item.variant}</p>}
                        <p className="text-[11px] text-muted-foreground mt-0.5">SKU: {item.sku}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">Qty: {item.qty}</span>
                          <div className="flex items-center gap-2">
                            {item.originalPrice > item.price && (
                              <span className="text-xs line-through text-muted-foreground">&#x20C1; {item.originalPrice}</span>
                            )}
                            <span className="text-sm font-bold text-foreground">&#x20C1; {item.price * item.qty}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery address */}
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Delivery Address
                </h2>
                <div className="text-sm space-y-0.5">
                  <p className="font-semibold text-foreground">{order.address.name}</p>
                  <p className="text-muted-foreground">{order.address.phone}</p>
                  <p className="text-muted-foreground">{order.address.line1}</p>
                  <p className="text-muted-foreground">{order.address.line2}</p>
                </div>
              </div>

              {/* Payment summary */}
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Payment Summary
                </h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>&#x20C1; {order.subtotal.toLocaleString()}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Product Discount</span>
                      <span>- &#x20C1; {order.discount}</span>
                    </div>
                  )}
                  {order.couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({order.coupon})</span>
                      <span>- &#x20C1; {order.couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground">
                    <span>Total</span>
                    <span>&#x20C1; {order.total.toLocaleString()}</span>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{order.paymentMethod}</span>
                    <span className="text-green-600 font-medium">{order.paymentStatus}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            {!submitted && (
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  Need Help?
                </h2>
                <div className="flex flex-wrap gap-2">
                  {order.status === "delivered" && (
                    <Button
                      variant="outline"
                      style={{ minHeight: 0 }}
                      className="h-9 gap-2 rounded-xl text-sm"
                      onClick={() => { setShowReturn(true); setShowCancel(false) }}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Return / Refund
                    </Button>
                  )}
                  {(order.status === "processing") && (
                    <Button
                      variant="outline"
                      style={{ minHeight: 0 }}
                      className="h-9 gap-2 rounded-xl text-sm text-red-500 border-red-200 hover:bg-red-50"
                      onClick={() => { setShowCancel(true); setShowReturn(false) }}
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Order
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    style={{ minHeight: 0 }}
                    className="h-9 gap-2 rounded-xl text-sm"
                    asChild
                  >
                    <a href="tel:+966800123456">
                      <PhoneCall className="h-4 w-4" />
                      Contact Support
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    style={{ minHeight: 0 }}
                    className="h-9 gap-2 rounded-xl text-sm"
                  >
                    <Star className="h-4 w-4" />
                    Write a Review
                  </Button>
                </div>

                {/* Cancel form */}
                {showCancel && (
                  <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-4 space-y-3">
                    <p className="text-sm font-semibold text-red-700">Cancel Order {order.id}</p>
                    <p className="text-xs text-red-600">Please select a reason for cancellation. This action cannot be undone.</p>
                    <div className="space-y-2">
                      {["Changed my mind", "Found a better price elsewhere", "Ordered by mistake", "Delivery time too long", "Other"].map((r) => (
                        <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="cancelReason"
                            value={r}
                            checked={cancelReason === r}
                            onChange={() => setCancelReason(r)}
                            className="accent-red-500"
                          />
                          {r}
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        style={{ minHeight: 0 }}
                        className="h-9 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm gap-2"
                        disabled={!cancelReason}
                        onClick={() => setSubmitted("cancel")}
                      >
                        Confirm Cancellation
                      </Button>
                      <Button
                        variant="outline"
                        style={{ minHeight: 0 }}
                        className="h-9 rounded-xl text-sm"
                        onClick={() => setShowCancel(false)}
                      >
                        Keep Order
                      </Button>
                    </div>
                  </div>
                )}

                {/* Return form */}
                {showReturn && (
                  <div className="mt-4 rounded-xl bg-secondary border border-border p-4 space-y-3">
                    <p className="text-sm font-semibold text-foreground">Return / Refund Request</p>
                    <p className="text-xs text-muted-foreground">Select a reason and we will guide you through the process.</p>
                    <div className="space-y-2">
                      {["Item damaged on arrival", "Wrong item received", "Item not as described", "Changed my mind", "Other"].map((r) => (
                        <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            name="returnReason"
                            value={r}
                            checked={returnReason === r}
                            onChange={() => setReturnReason(r)}
                            className="accent-primary"
                          />
                          {r}
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        style={{ minHeight: 0 }}
                        className="h-9 rounded-xl bg-brand-gradient text-white text-sm gap-2"
                        disabled={!returnReason}
                        onClick={() => setSubmitted("return")}
                      >
                        Submit Return Request
                      </Button>
                      <Button
                        variant="outline"
                        style={{ minHeight: 0 }}
                        className="h-9 rounded-xl text-sm"
                        onClick={() => setShowReturn(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Submitted confirmation */}
            {submitted && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-green-700">
                    {submitted === "cancel" ? "Cancellation Request Submitted" : "Return Request Submitted"}
                  </p>
                  <p className="text-xs text-green-600 mt-0.5">
                    {submitted === "cancel"
                      ? "Your order cancellation has been received. A refund will be processed within 3-5 business days."
                      : "Your return request has been received. Our team will contact you within 24 hours with next steps."}
                  </p>
                </div>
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
