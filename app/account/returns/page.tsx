"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { CategoryNav } from "@/components/category-nav"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import Image from "next/image"
import { Button } from "@/components/ui/button"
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
  XCircle,
  Plus,
  ChevronDown,
  ChevronUp,
  Upload,
  Truck,
  Package,
  CreditCard as RefundCard,
  AlertCircle,
  X,
  ArrowLeft,
  ImageIcon,
} from "lucide-react"

/* ─── Shared user ─── */
const user = {
  name: "Ahmed Al-Rashidi",
  email: "ahmed@example.com",
  tier: "Gold",
  points: 2340,
}

/* ─── Sidebar menu ─── */
const menuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Order History",     icon: ShoppingBag, href: "/account/orders",  badge: null },
      { label: "Returns & Refunds", icon: RotateCcw,   href: "/account/returns", badge: null },
      { label: "Reviews",           icon: Star,        href: "#",                badge: "2 pending" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Settings", icon: User,       href: "/account/profile",   badge: null },
      { label: "Saved Addresses",    icon: MapPin,     href: "/account/addresses", badge: null },
      { label: "Payment Methods",    icon: CreditCard, href: "/account/payment",   badge: null },
      { label: "Wishlist",           icon: Heart,      href: "/account/wishlist",  badge: "8" },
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

/* ─── Return status config ─── */
const returnStatusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  pending:           { label: "Pending Review",     color: "text-amber-700",  bg: "bg-amber-50 border-amber-200",  icon: Clock },
  approved:          { label: "Approved",           color: "text-blue-700",   bg: "bg-blue-50 border-blue-200",    icon: CheckCircle2 },
  pickup_scheduled:  { label: "Pickup Scheduled",   color: "text-purple-700", bg: "bg-purple-50 border-purple-200", icon: Truck },
  refunded:          { label: "Refunded",           color: "text-green-700",  bg: "bg-green-50 border-green-200",  icon: RefundCard },
  rejected:          { label: "Rejected",           color: "text-red-600",    bg: "bg-red-50 border-red-200",      icon: XCircle },
}

/* ─── Mock returns ─── */
const allReturns = [
  {
    id: "RET-10047",
    orderId: "AWH-20847",
    date: "30 Mar 2026",
    item: { name: "Canon EOS R6 Mark III", image: "/images/products/canon-r6.jpg", price: 4999, qty: 1 },
    reason: "Defective / Not working",
    method: "Pickup",
    status: "pickup_scheduled",
    refundAmount: 4999,
    refundTo: "Original Card (**** 4521)",
    expectedRefundDate: "Apr 5, 2026",
    timeline: [
      { label: "Return Requested",    date: "30 Mar 2026, 10:14 AM", done: true },
      { label: "Request Approved",    date: "30 Mar 2026, 2:30 PM",  done: true },
      { label: "Pickup Scheduled",    date: "Apr 1, 2026",           done: true },
      { label: "Item Collected",      date: "Pending",               done: false },
      { label: "Refund Processed",    date: "Pending",               done: false },
    ],
    supportNote: "Our team will pick up the item on Apr 1 between 10 AM - 2 PM.",
  },
  {
    id: "RET-10031",
    orderId: "AWH-20778",
    date: "15 Mar 2026",
    item: { name: "Sony WH-1000XM5", image: "/images/products/sony-headphones.jpg", price: 1299, qty: 1 },
    reason: "Wrong item received",
    method: "Drop-off",
    status: "refunded",
    refundAmount: 1299,
    refundTo: "Original Card (**** 4521)",
    expectedRefundDate: "Mar 22, 2026",
    timeline: [
      { label: "Return Requested",  date: "15 Mar 2026", done: true },
      { label: "Request Approved",  date: "16 Mar 2026", done: true },
      { label: "Item Dropped Off",  date: "17 Mar 2026", done: true },
      { label: "Item Inspected",    date: "19 Mar 2026", done: true },
      { label: "Refund Processed",  date: "22 Mar 2026", done: true },
    ],
    supportNote: null,
  },
  {
    id: "RET-10018",
    orderId: "AWH-20754",
    date: "5 Mar 2026",
    item: { name: "Nikon Z50 II Kit", image: "/images/products/nikon-z50.jpg", price: 3200, qty: 1 },
    reason: "Changed my mind",
    method: "Pickup",
    status: "rejected",
    refundAmount: 0,
    refundTo: null,
    expectedRefundDate: null,
    timeline: [
      { label: "Return Requested",  date: "5 Mar 2026",  done: true },
      { label: "Request Reviewed",  date: "6 Mar 2026",  done: true },
      { label: "Request Rejected",  date: "7 Mar 2026",  done: true },
    ],
    supportNote: "Return rejected: item is not eligible for returns under the change-of-mind policy after 7 days.",
  },
]

/* ─── Eligible orders for new return ─── */
const eligibleOrders = [
  {
    id: "AWH-20847",
    date: "28 Mar 2026",
    items: [
      { name: "Canon EOS R6 Mark III", image: "/images/products/canon-r6.jpg", price: 4999 },
    ],
  },
  {
    id: "AWH-20778",
    date: "2 Mar 2026",
    items: [
      { name: "Sony WH-1000XM5",    image: "/images/products/sony-headphones.jpg", price: 1299 },
      { name: "Samsung Galaxy Buds", image: "/images/products/galaxy-buds.jpg",    price: 1151 },
    ],
  },
]

const returnReasons = [
  "Defective / Not working",
  "Wrong item received",
  "Item not as described",
  "Damaged in shipping",
  "Missing parts / accessories",
  "Changed my mind",
  "Other",
]

/* ─── Sidebar ─── */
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

/* ─── Return Request Form ─── */
function ReturnForm({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const [details, setDetails] = useState("")
  const [method, setMethod] = useState<"pickup" | "dropoff">("pickup")
  const [photos, setPhotos] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)

  const order = eligibleOrders.find((o) => o.id === selectedOrder)

  const handleSubmit = () => {
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-1">Return Request Submitted</h3>
        <p className="text-sm text-muted-foreground mb-1">Reference: <span className="font-semibold text-foreground">RET-10052</span></p>
        <p className="text-sm text-muted-foreground mb-6">We will review your request within 24 hours and notify you by SMS and email.</p>
        <Button
          onClick={onClose}
          className="rounded-xl bg-brand-gradient text-white font-bold px-8 hover:opacity-90 transition-opacity"
        >
          Done
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          {step === 2 && (
            <button onClick={() => setStep(1)} style={{ minHeight: 0 }} className="mr-1 rounded-lg p-1 hover:bg-secondary">
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
          <h3 className="text-base font-bold text-foreground">Request a Return</h3>
          <span className="text-xs text-muted-foreground">Step {step} of 2</span>
        </div>
        <button onClick={onClose} style={{ minHeight: 0 }} className="rounded-lg p-1 hover:bg-secondary">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {step === 1 ? (
          <>
            {/* Step 1: Select order + item */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">Select Order</p>
              <div className="space-y-2">
                {eligibleOrders.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => { setSelectedOrder(o.id); setSelectedItem(null) }}
                    style={{ minHeight: 0 }}
                    className={`w-full text-left rounded-xl border-2 p-3 transition-all ${
                      selectedOrder === o.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-foreground">{o.id}</span>
                      <span className="text-[11px] text-muted-foreground">{o.date}</span>
                    </div>
                    <div className="flex gap-2">
                      {o.items.map((item) => (
                        <div key={item.name} className="relative h-10 w-10 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                          <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                        </div>
                      ))}
                      <p className="text-xs text-muted-foreground self-center line-clamp-2">
                        {o.items.map((i) => i.name).join(", ")}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {order && order.items.length > 1 && (
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">Select Item to Return</p>
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => setSelectedItem(item.name)}
                      style={{ minHeight: 0 }}
                      className={`w-full text-left flex items-center gap-3 rounded-xl border-2 p-3 transition-all ${
                        selectedItem === item.name ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}
                    >
                      <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">&#x20C1; {item.price.toLocaleString()}</p>
                      </div>
                      <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        selectedItem === item.name ? "border-primary" : "border-border"
                      }`}>
                        {selectedItem === item.name && <div className="h-2 w-2 rounded-full bg-primary" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={() => setStep(2)}
              disabled={!selectedOrder || (order && order.items.length > 1 && !selectedItem)}
              className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold disabled:opacity-40"
            >
              Continue
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </>
        ) : (
          <>
            {/* Step 2: Reason, photos, method */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Reason for Return *</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {returnReasons.map((r) => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    style={{ minHeight: 0 }}
                    className={`text-left rounded-xl border-2 px-3 py-2.5 text-sm transition-all ${
                      reason === r ? "border-primary bg-primary/5 text-primary font-medium" : "border-border text-foreground hover:border-primary/30"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Additional Details <span className="font-normal text-muted-foreground">(Optional)</span>
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                placeholder="Describe the issue in more detail..."
                className="w-full rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm outline-none resize-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Photo upload */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">Upload Photos <span className="font-normal text-muted-foreground">(Optional, max 4)</span></p>
              <p className="text-xs text-muted-foreground mb-2">Photos help us process your return faster.</p>
              <div className="flex gap-2 flex-wrap">
                {photos.map((photo, i) => (
                  <div key={i} className="relative h-16 w-16 rounded-xl overflow-hidden bg-secondary border border-border">
                    <div className="flex h-full w-full items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <button
                      onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                      style={{ minHeight: 0 }}
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-white"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
                {photos.length < 4 && (
                  <button
                    onClick={() => setPhotos((p) => [...p, `photo-${p.length + 1}`])}
                    style={{ minHeight: 0 }}
                    className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border hover:border-primary/40 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    <span className="text-[10px]">Add</span>
                  </button>
                )}
              </div>
            </div>

            {/* Return method */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Return Method</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMethod("pickup")}
                  style={{ minHeight: 0 }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all ${
                    method === "pickup" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <Truck className={`h-5 w-5 ${method === "pickup" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${method === "pickup" ? "text-primary" : "text-foreground"}`}>Home Pickup</span>
                  <span className="text-[11px] text-muted-foreground text-center">We collect from your address</span>
                </button>
                <button
                  onClick={() => setMethod("dropoff")}
                  style={{ minHeight: 0 }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all ${
                    method === "dropoff" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <Package className={`h-5 w-5 ${method === "dropoff" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${method === "dropoff" ? "text-primary" : "text-foreground"}`}>Drop-off Point</span>
                  <span className="text-[11px] text-muted-foreground text-center">Drop at nearest center</span>
                </button>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={!reason}
              className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold disabled:opacity-40 hover:opacity-90 transition-opacity"
            >
              Submit Return Request
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

/* ─── Return Card ─── */
function ReturnCard({ ret }: { ret: typeof allReturns[0] }) {
  const [expanded, setExpanded] = useState(false)
  const status = returnStatusConfig[ret.status]
  const StatusIcon = status.icon

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-all">
      {/* Header row */}
      <div className="flex items-start gap-4 p-4">
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-secondary">
          <Image src={ret.item.image} alt={ret.item.name} fill className="object-contain p-1.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <p className="text-xs text-muted-foreground">Return {ret.id} · Order {ret.orderId}</p>
              <p className="text-sm font-semibold text-foreground truncate mt-0.5">{ret.item.name}</p>
            </div>
            <span className={`flex-shrink-0 flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${status.color} ${status.bg}`}>
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
            <span>Requested: {ret.date}</span>
            <span>{ret.reason}</span>
            <span>{ret.method}</span>
          </div>
        </div>
      </div>

      {/* Refund summary bar */}
      {ret.refundAmount > 0 && (
        <div className="mx-4 mb-3 flex items-center justify-between rounded-xl bg-green-50 border border-green-200 px-3 py-2">
          <div className="flex items-center gap-2">
            <RefundCard className="h-3.5 w-3.5 text-green-600" />
            <span className="text-xs font-medium text-green-700">
              {ret.status === "refunded" ? "Refunded" : "Expected Refund"}: &#x20C1; {ret.refundAmount.toLocaleString()}
            </span>
          </div>
          <span className="text-[11px] text-green-600">
            {ret.status === "refunded" ? ret.refundTo : `By ${ret.expectedRefundDate}`}
          </span>
        </div>
      )}

      {ret.status === "rejected" && ret.supportNote && (
        <div className="mx-4 mb-3 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-700">{ret.supportNote}</p>
        </div>
      )}

      {/* Expand timeline */}
      <div className="border-t border-border">
        <button
          onClick={() => setExpanded(!expanded)}
          style={{ minHeight: 0 }}
          className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-primary hover:bg-primary/5 transition-colors"
        >
          View Timeline
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {expanded && (
          <div className="px-4 pb-4">
            {/* Support note */}
            {ret.supportNote && ret.status !== "rejected" && (
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-blue-50 border border-blue-200 px-3 py-2">
                <AlertCircle className="h-3.5 w-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">{ret.supportNote}</p>
              </div>
            )}
            {/* Timeline */}
            <div className="relative pl-5">
              <div className="absolute left-1.5 top-2 bottom-2 w-px bg-border" />
              {ret.timeline.map((step, i) => (
                <div key={i} className="relative flex items-start gap-3 mb-3 last:mb-0">
                  <div className={`absolute -left-3.5 mt-0.5 h-3 w-3 rounded-full border-2 flex-shrink-0 ${
                    step.done ? "border-primary bg-primary" : "border-border bg-card"
                  }`} />
                  <div>
                    <p className={`text-xs font-semibold ${step.done ? "text-foreground" : "text-muted-foreground"}`}>
                      {step.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Page ─── */
export default function ReturnsPage() {
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState("All")

  const filterTabs = ["All", "Pending", "Approved", "Pickup Scheduled", "Refunded", "Rejected"]

  const statusKeyMap: Record<string, string> = {
    "Pending":          "pending",
    "Approved":         "approved",
    "Pickup Scheduled": "pickup_scheduled",
    "Refunded":         "refunded",
    "Rejected":         "rejected",
  }

  const filtered = filterStatus === "All"
    ? allReturns
    : allReturns.filter((r) => r.status === statusKeyMap[filterStatus])

  return (
    <div className="min-h-screen bg-background font-sans">
      <HeaderV2 />
      <CategoryNav />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24 md:pb-8">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/" className="hover:text-foreground transition-colors">Home</a>
          <ChevronRight className="h-3 w-3" />
          <a href="/account" className="hover:text-foreground transition-colors">Account</a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Returns &amp; Refunds</span>
        </nav>

        <div className="flex gap-6">
          <SidebarNav active="Returns & Refunds" />

          <div className="flex-1 min-w-0 space-y-4">
            {/* Page header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-foreground">Returns &amp; Refunds</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{allReturns.length} total requests</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 rounded-xl bg-brand-gradient text-white font-bold text-sm px-4 h-10 hover:opacity-90 transition-opacity"
              >
                {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {showForm ? "Cancel" : "New Return"}
              </Button>
            </div>

            {/* Policy notice */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800">
                Returns are accepted within <span className="font-semibold">7 days</span> of delivery for most items. Electronics must be unopened unless defective. Refunds are processed within 3-5 business days after item inspection.
              </p>
            </div>

            {/* Return form */}
            {showForm && <ReturnForm onClose={() => setShowForm(false)} />}

            {/* Filter tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {filterTabs.map((tab) => {
                const count = tab === "All"
                  ? allReturns.length
                  : allReturns.filter((r) => r.status === statusKeyMap[tab]).length
                return (
                  <button
                    key={tab}
                    onClick={() => setFilterStatus(tab)}
                    style={{ minHeight: 0 }}
                    className={`flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === tab
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab} {count > 0 && <span className="ml-0.5 opacity-70">({count})</span>}
                  </button>
                )
              })}
            </div>

            {/* Returns list */}
            {filtered.length > 0 ? (
              <div className="space-y-3">
                {filtered.map((ret) => (
                  <ReturnCard key={ret.id} ret={ret} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card py-16 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
                  <RotateCcw className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-base font-semibold text-foreground mb-1">No returns found</p>
                <p className="text-sm text-muted-foreground mb-4">No return requests match this filter.</p>
                <button
                  onClick={() => setFilterStatus("All")}
                  style={{ minHeight: 0 }}
                  className="text-sm text-primary hover:underline"
                >
                  View all returns
                </button>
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
