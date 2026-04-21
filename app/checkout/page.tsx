"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  ChevronRight,
  MapPin,
  Plus,
  Truck,
  CreditCard,
  Smartphone,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit2,
  Lock,
  Tag,
  Package,
  CalendarClock,
  Info,
} from "lucide-react"
/* ─── Types ─── */
interface Address {
  id: number
  label: string
  name: string
  phone: string
  line1: string
  city: string
  default?: boolean
}

type PaymentMethod = "card" | "applepay" | "tabby" | "tamara" | "cod" | "bank"

/* ─── Static Data ─── */
const addresses: Address[] = [
  {
    id: 1,
    label: "Home",
    name: "Ahmed Al-Rashid",
    phone: "+966 50 123 4567",
    line1: "Apartment 4B, Al Olaya Tower, King Fahd Road",
    city: "Riyadh, Saudi Arabia",
    default: true,
  },
  {
    id: 2,
    label: "Office",
    name: "Ahmed Al-Rashid",
    phone: "+966 50 123 4567",
    line1: "Floor 12, Al Faisaliyah Center, Al Olaya",
    city: "Riyadh, Saudi Arabia",
  },
]

const orderItems = [
  {
    id: 1,
    name: "Canon EOS R6 Mark III Mirrorless Camera Body",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
    price: 4999,
    originalPrice: 5999,
    qty: 1,
    variant: "Body Only",
  },
  {
    id: 2,
    name: "DeLonghi Magnifica Evo Automatic Coffee Machine",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",
    price: 2299,
    originalPrice: 2799,
    qty: 1,
    variant: "Titanium Black",
  },
  {
    id: 3,
    name: "Dyson V15 Detect Absolute Vacuum Cleaner",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
    price: 2999,
    qty: 2,
    variant: "Yellow/Nickel",
  },
]

const paymentMethods: { id: PaymentMethod; label: string; sub?: string; icon: React.ReactNode }[] = [
  {
    id: "card",
    label: "Credit / Debit Card",
    sub: "Visa, Mastercard, Mada",
    icon: <CreditCard className="h-5 w-5 text-primary" />,
  },
  {
    id: "applepay",
    label: "Apple Pay",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-foreground">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
    ),
  },
  {
    id: "tabby",
    label: "Tabby",
    sub: "4 interest-free payments",
    icon: <Smartphone className="h-5 w-5 text-[#3ebeb0]" />,
  },
  {
    id: "tamara",
    label: "Tamara",
    sub: "Split in 3 payments",
    icon: <Smartphone className="h-5 w-5 text-[#2e3192]" />,
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    sub: "Pay when you receive",
    icon: <Package className="h-5 w-5 text-amber-500" />,
  },
  {
    id: "bank",
    label: "Bank Transfer",
    sub: "Direct bank transfer",
    icon: <Building2 className="h-5 w-5 text-muted-foreground" />,
  },
]

/* ─── Main Page ─── */
export default function CheckoutPage() {
  const [selectedAddress, setSelectedAddress] = useState(1)
  const [showAddresses, setShowAddresses] = useState(false)
  const [payment, setPayment] = useState<PaymentMethod | null>(null)
  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [cardCvc, setCardCvc] = useState("")
  const [saveCard, setSaveCard] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [promoCode] = useState("EID10")

  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0)
  const savings = orderItems.reduce((s, i) => s + ((i.originalPrice ?? i.price) - i.price) * i.qty, 0)
  const couponDiscount = Math.round(subtotal * 0.1)
  const total = subtotal - couponDiscount

  // Order is ready when: address selected + payment chosen + (if card: all fields filled)
  const cardComplete = cardNumber.replace(/\s/g, "").length === 16 && cardName.trim().length > 0 && cardExpiry.length === 5 && cardCvc.length >= 3
  const isOrderReady = !!selectedAddress && !!payment && (payment !== "card" || cardComplete)

  const formatCard = (val: string) =>
    val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim()

  const formatExpiry = (val: string) => {
    const d = val.replace(/\D/g, "").slice(0, 4)
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <HeaderV2 />
        <main className="mx-auto max-w-lg px-4 py-16 flex flex-col items-center text-center gap-6">
          <div className="rounded-full bg-green-100 p-6">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Order Placed!</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Your order <span className="font-semibold text-foreground">#AWH-2024-8821</span> has been confirmed.
              You will receive an SMS and email shortly.
            </p>
          </div>
          <div className="w-full rounded-2xl border border-border bg-card p-4 text-sm space-y-2.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order Total</span>
              <span className="font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Delivery</span>
              <span className="font-semibold text-foreground">2-4 Business Days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-semibold text-foreground capitalize">{payment === "card" ? "Credit Card" : payment ?? "—"}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button asChild className="flex-1 h-12 rounded-xl bg-brand-gradient text-white font-bold">
              <a href="#">Track Order</a>
            </Button>
            <Button asChild variant="outline" className="flex-1 h-12 rounded-xl">
              <a href="/">Continue Shopping</a>
            </Button>
          </div>
        </main>
        <Footer />
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <a href="/cart" className="hover:text-primary transition-colors">Cart</a>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-foreground">Checkout</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-2 space-y-4">

            {/* ── 1. Delivery Address ── */}
            <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">1</div>
                  <h2 className="text-base font-bold text-foreground">Delivery Address</h2>
                </div>
                <button
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  onClick={() => setShowAddresses(!showAddresses)}
                  style={{ minHeight: 0 }}
                >
                  {showAddresses ? "Hide" : "Change"}
                  {showAddresses ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </div>

              {/* Selected address */}
              {(() => {
                const addr = addresses.find((a) => a.id === selectedAddress)!
                return (
                  <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
                    <div className="mt-0.5 rounded-lg bg-primary/10 p-1.5">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-primary uppercase tracking-wide">{addr.label}</span>
                        {addr.default && (
                          <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary">Default</span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-foreground">{addr.name}</p>
                      <p className="text-xs text-muted-foreground">{addr.phone}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{addr.line1}, {addr.city}</p>
                    </div>
                    <button style={{ minHeight: 0 }} className="text-muted-foreground hover:text-primary">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })()}

              {/* Address list */}
              {showAddresses && (
                <div className="mt-3 space-y-2">
                  {addresses.filter((a) => a.id !== selectedAddress).map((addr) => (
                    <button
                      key={addr.id}
                      onClick={() => { setSelectedAddress(addr.id); setShowAddresses(false) }}
                      style={{ minHeight: 0 }}
                      className="w-full text-left flex items-start gap-3 rounded-xl border border-border bg-secondary/30 p-3 hover:border-primary/40 hover:bg-primary/5 transition-all"
                    >
                      <div className="mt-0.5 rounded-lg bg-secondary p-1.5">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{addr.label}</span>
                        <p className="text-sm font-semibold text-foreground">{addr.name}</p>
                        <p className="text-xs text-muted-foreground">{addr.line1}, {addr.city}</p>
                      </div>
                    </button>
                  ))}
                  <button
                    style={{ minHeight: 0 }}
                    className="w-full flex items-center gap-2 rounded-xl border border-dashed border-primary/40 p-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Add new address
                  </button>
                </div>
              )}
            </section>

            {/* ── 2. Delivery Info ── */}
            <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</div>
                <h2 className="text-base font-bold text-foreground">Delivery</h2>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-primary/5 border border-primary/20 p-3.5">
                <div className="rounded-lg bg-primary/10 p-2 mt-0.5 flex-shrink-0">
                  <Truck className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">Standard Delivery</p>
                    <span className="text-sm font-bold text-green-600">FREE</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Estimated arrival: 2-4 business days</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[11px] text-muted-foreground">Expected by <span className="font-semibold text-foreground">Apr 3 - Apr 5</span></span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground">
                <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                <span>Free delivery on all orders. Delivery times may vary for remote areas.</span>
              </div>
            </section>

            {/* ── 3. Payment Method ── */}
            <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">3</div>
                <h2 className="text-base font-bold text-foreground">Payment Method</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.id}
                    onClick={() => setPayment(pm.id)}
                    style={{ minHeight: 0 }}
                    className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition-all ${
                      payment === pm.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className={`rounded-lg p-1.5 ${payment === pm.id ? "bg-primary/10" : "bg-secondary"}`}>
                      {pm.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{pm.label}</p>
                      {pm.sub && <p className="text-[10px] text-muted-foreground">{pm.sub}</p>}
                    </div>
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      payment === pm.id ? "border-primary" : "border-border"
                    }`}>
                      {payment === pm.id && <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                  </button>
                ))}
              </div>

              {/* Card form */}
              {payment === "card" && (
                <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">Card Number</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCard(e.target.value))}
                        style={{ minHeight: 0 }}
                        className="w-full rounded-xl border border-border bg-card px-4 py-2.5 pr-12 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                        <div className="h-4 w-6 rounded bg-blue-600 opacity-80" />
                        <div className="h-4 w-6 rounded bg-red-500 opacity-80" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="Name as on card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-foreground mb-1.5 block">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        style={{ minHeight: 0 }}
                        className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-foreground mb-1.5 block">CVV</label>
                      <input
                        type="password"
                        placeholder="•••"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.slice(0, 4))}
                        style={{ minHeight: 0 }}
                        className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                      className="h-4 w-4 rounded border-border accent-primary"
                    />
                    <span className="text-xs text-muted-foreground">Save card for future payments</span>
                  </label>
                </div>
              )}

              {/* Tabby info */}
              {payment === "tabby" && (
                <div className="rounded-xl border border-[#3ebeb0]/30 bg-[#3ebeb0]/5 p-4">
                  <p className="text-sm font-semibold text-foreground mb-1">Pay in 4 with Tabby</p>
                  <p className="text-xs text-muted-foreground">
                    Split your purchase into 4 interest-free payments of{" "}
                    <span className="font-bold text-foreground">&#x20C1; {Math.round(total / 4).toLocaleString()}</span> every month. No fees, no interest.
                  </p>
                </div>
              )}

              {/* Tamara info */}
              {payment === "tamara" && (
                <div className="rounded-xl border border-[#2e3192]/20 bg-[#2e3192]/5 p-4">
                  <p className="text-sm font-semibold text-foreground mb-1">Split in 3 with Tamara</p>
                  <p className="text-xs text-muted-foreground">
                    Pay{" "}
                    <span className="font-bold text-foreground">&#x20C1; {Math.round(total / 3).toLocaleString()}</span>{" "}
                    now, then in 30 and 60 days. Zero interest.
                  </p>
                </div>
              )}

              {/* Secure badge */}
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5 text-green-500" />
                <span>Your payment info is encrypted and 100% secure</span>
                <ShieldCheck className="h-3.5 w-3.5 text-green-500 ml-auto" />
              </div>
            </section>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="lg:col-span-1 space-y-3">

            {/* Mobile order summary toggle */}
            <button
              className="lg:hidden w-full flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
              onClick={() => setShowSummary(!showSummary)}
              style={{ minHeight: 0 }}
            >
              <span className="text-sm font-semibold text-foreground">Order Summary ({orderItems.length} items)</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                {showSummary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {/* Order Summary Card */}
            <div className={`${showSummary ? "block" : "hidden"} lg:block`}>
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4 lg:sticky lg:top-24">

                <h2 className="text-base font-bold text-foreground hidden lg:block">Order Summary</h2>

                {/* Items */}
                <div className="space-y-3">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex gap-2.5 items-center">
                      <div className="relative h-14 w-14 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                          {item.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">{item.name}</p>
                        {item.variant && <p className="text-[10px] text-muted-foreground">{item.variant}</p>}
                      </div>
                      <span className="text-sm font-bold text-foreground flex-shrink-0">
                        &#x20C1; {(item.price * item.qty).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border" />

                {/* Applied promo */}
                {promoCode && (
                  <div className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-3 py-2">
                    <Tag className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                    <span className="text-xs font-semibold text-green-700 flex-1">{promoCode} applied</span>
                    <span className="text-xs font-bold text-green-700">-&#x20C1; {couponDiscount.toLocaleString()}</span>
                  </div>
                )}

                {/* Price breakdown */}
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-medium text-foreground">&#x20C1; {subtotal.toLocaleString()}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Item savings</span>
                      <span className="font-semibold">-&#x20C1; {savings.toLocaleString()}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Coupon ({promoCode})</span>
                      <span className="font-semibold">-&#x20C1; {couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span className="font-medium text-green-600">FREE</span>
                  </div>
                </div>

                <div className="border-t border-border pt-3 flex justify-between items-center">
                  <span className="text-base font-bold text-foreground">Total</span>
                  <div className="text-right">
                    <span className="text-xl font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
                    <p className="text-[10px] text-muted-foreground">Inclusive of VAT</p>
                  </div>
                </div>

                <Button
                  onClick={() => setOrderPlaced(true)}
                  disabled={!isOrderReady}
                  className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-base transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Place Order
                </Button>

                {/* Payment logos */}
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  {["Visa", "MC", "Mada", "Apple"].map((b) => (
                    <span key={b} className="rounded border border-border bg-secondary px-2 py-1 text-[9px] font-bold text-muted-foreground">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky mobile place order bar */}
      <div className="fixed bottom-16 left-0 right-0 z-40 md:hidden border-t border-border bg-card/95 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">{orderItems.reduce((s, i) => s + i.qty, 0)} items</span>
          <span className="text-base font-bold text-foreground">&#x20C1; {total.toLocaleString()}</span>
        </div>
        <Button
          onClick={() => setOrderPlaced(true)}
          disabled={!isOrderReady}
          className="w-full h-12 rounded-xl bg-brand-gradient text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Lock className="h-4 w-4 mr-2" />
          Place Order · &#x20C1; {total.toLocaleString()}
        </Button>
      </div>

      <Footer />
      <BottomNav />
    </div>
  )
}
