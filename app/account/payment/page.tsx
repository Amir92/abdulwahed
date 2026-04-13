"use client"

import { useState } from "react"
import { HeaderV2 } from "@/components/header-v2"
import { CategoryNav } from "@/components/category-nav"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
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
  Gift,
  Shield,
  Plus,
  Trash2,
  Check,
  X,
  Lock,
  Star,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react"

/* ─── Types ─── */
type CardNetwork = "visa" | "mastercard" | "mada" | "amex"

interface SavedCard {
  id: number
  network: CardNetwork
  last4: string
  holderName: string
  expiry: string
  isDefault: boolean
}

/* ─── Mock Data ─── */
const menuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Order History", icon: ShoppingBag, href: "/account/orders", badge: null },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Settings", icon: User, href: "/account/profile", badge: null },
      { label: "Saved Addresses", icon: MapPin, href: "/account/addresses", badge: null },
      { label: "Payment Methods", icon: CreditCard, href: "/account/payment", badge: null },
      { label: "Wishlist", icon: Heart, href: "/account/wishlist", badge: "12" },
    ],
  },
  {
    title: "More",
    items: [
      { label: "Rewards & Points", icon: Gift, href: "#", badge: null },
      { label: "Notifications", icon: Bell, href: "#", badge: "3" },
      { label: "Security", icon: Shield, href: "#", badge: null },
    ],
  },
]

const initialCards: SavedCard[] = [
  { id: 1, network: "visa",       last4: "4321", holderName: "AHMED AL-RASHIDI", expiry: "09/27", isDefault: true  },
  { id: 2, network: "mada",       last4: "8876", holderName: "AHMED AL-RASHIDI", expiry: "02/26", isDefault: false },
  { id: 3, network: "mastercard", last4: "1193", holderName: "AHMED AL-RASHIDI", expiry: "11/25", isDefault: false },
]

const emptyForm = {
  cardNumber: "",
  holderName: "",
  expiry: "",
  cvc: "",
  saveAsDefault: false,
}

/* ─── Network helpers ─── */
const networkLabel: Record<CardNetwork, string> = {
  visa: "Visa", mastercard: "Mastercard", mada: "Mada", amex: "Amex",
}

const networkColor: Record<CardNetwork, string> = {
  visa:       "bg-blue-600",
  mastercard: "bg-orange-500",
  mada:       "bg-green-700",
  amex:       "bg-slate-700",
}

function detectNetwork(number: string): CardNetwork | null {
  const n = number.replace(/\s/g, "")
  if (/^4/.test(n))         return "visa"
  if (/^5[1-5]/.test(n))   return "mastercard"
  if (/^(51|58|9)/.test(n)) return "mada"
  if (/^3[47]/.test(n))     return "amex"
  return null
}

/* ─── Card Visual ─── */
function CardVisual({ card }: { card: SavedCard }) {
  return (
    <div className={`relative h-36 w-full max-w-xs rounded-2xl p-4 text-white shadow-lg overflow-hidden ${networkColor[card.network]}`}>
      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="text-xs font-semibold opacity-80 uppercase tracking-wider">{networkLabel[card.network]}</span>
          {card.isDefault && (
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              <Star className="h-2.5 w-2.5 fill-current" /> Default
            </span>
          )}
        </div>
        <div>
          <p className="mb-1 font-mono text-base tracking-[0.2em]">
            •••• •••• •••• {card.last4}
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[9px] opacity-70 uppercase">Card Holder</p>
              <p className="text-xs font-semibold">{card.holderName}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] opacity-70 uppercase">Expires</p>
              <p className="text-xs font-semibold">{card.expiry}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Sidebar Nav ─── */
function SidebarNav({ active }: { active: string }) {
  return (
    <aside className="hidden md:block w-64 flex-shrink-0">
      <div className="sticky top-24 rounded-2xl border border-border bg-card overflow-hidden">
        {/* Profile mini */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-white font-bold text-sm">
            AR
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Ahmed Al-Rashidi</p>
            <p className="text-[11px] text-muted-foreground">Gold Member</p>
          </div>
        </div>
        {menuSections.map((section) => (
          <div key={section.title} className="border-b border-border last:border-0 py-1">
            <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
            {section.items.map((item) => {
              const Icon = item.icon
              const isActive = item.href === active
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                    isActive ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">{item.badge}</span>
                  )}
                  {isActive && <ChevronRight className="h-3.5 w-3.5" />}
                </a>
              )
            })}
          </div>
        ))}
        <div className="p-2">
          <a href="/login" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
            <LogOut className="h-4 w-4" />
            Sign Out
          </a>
        </div>
      </div>
    </aside>
  )
}

/* ─── Main Page ─── */
export default function PaymentMethodsPage() {
  const [cards, setCards] = useState<SavedCard[]>(initialCards)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Partial<Record<keyof typeof emptyForm, string>>>({})
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [showCvc, setShowCvc] = useState(false)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const detectedNetwork = detectNetwork(form.cardNumber)

  const setField = (key: keyof typeof emptyForm, val: string | boolean) => {
    setForm((f) => ({ ...f, [key]: val }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 16)
    return digits.replace(/(.{4})/g, "$1 ").trim()
  }

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4)
    if (digits.length >= 3) return digits.slice(0, 2) + "/" + digits.slice(2)
    return digits
  }

  const validate = () => {
    const e: typeof errors = {}
    const rawNum = form.cardNumber.replace(/\s/g, "")
    if (rawNum.length < 16)         e.cardNumber = "Enter a valid 16-digit card number"
    if (!form.holderName.trim())    e.holderName = "Card holder name is required"
    if (form.expiry.length < 5)     e.expiry     = "Enter a valid expiry date"
    if (form.cvc.length < 3)        e.cvc        = "Enter a valid CVV/CVC"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleAddCard = () => {
    if (!validate()) return
    const rawNum = form.cardNumber.replace(/\s/g, "")
    const newCard: SavedCard = {
      id: Date.now(),
      network: detectedNetwork ?? "visa",
      last4: rawNum.slice(-4),
      holderName: form.holderName.toUpperCase(),
      expiry: form.expiry,
      isDefault: form.saveAsDefault || cards.length === 0,
    }
    setCards((prev) => {
      const updated = form.saveAsDefault || prev.length === 0
        ? prev.map((c) => ({ ...c, isDefault: false }))
        : prev
      return [...updated, newCard]
    })
    setForm(emptyForm)
    setShowForm(false)
    showToast("Card added successfully")
  }

  const handleSetDefault = (id: number) => {
    setCards((prev) => prev.map((c) => ({ ...c, isDefault: c.id === id })))
    showToast("Default card updated")
  }

  const handleDelete = (id: number) => {
    const isDefault = cards.find((c) => c.id === id)?.isDefault
    setCards((prev) => {
      const remaining = prev.filter((c) => c.id !== id)
      if (isDefault && remaining.length > 0) remaining[0].isDefault = true
      return remaining
    })
    setDeleteId(null)
    showToast("Card removed")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <HeaderV2 />
      <CategoryNav />

      <main className="flex-1 py-6 md:py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex gap-6">
            <SidebarNav active="/account/payment" />

            <div className="flex-1 min-w-0 space-y-5">

              {/* Page Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-foreground">Payment Methods</h1>
                  <p className="text-sm text-muted-foreground mt-0.5">Manage your saved cards</p>
                </div>
                {!showForm && (
                  <Button
                    onClick={() => { setShowForm(true); setForm(emptyForm) }}
                    className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90"
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add New Card
                  </Button>
                )}
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
                <Lock className="h-4 w-4 text-green-600 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Your card details are encrypted and stored securely. We never store your full card number.
                </p>
              </div>

              {/* Add Card Form */}
              {showForm && (
                <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-foreground">Add New Card</h2>
                    <button
                      onClick={() => { setShowForm(false); setErrors({}) }}
                      style={{ minHeight: 0 }}
                      className="rounded-lg p-1.5 hover:bg-secondary transition-colors"
                    >
                      <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>

                  {/* Live card preview */}
                  <div className="flex justify-center">
                    <div className={`relative h-36 w-full max-w-xs rounded-2xl p-4 text-white shadow-lg overflow-hidden transition-all ${
                      detectedNetwork ? networkColor[detectedNetwork] : "bg-muted"
                    }`}>
                      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
                      <div className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-white/10" />
                      <div className="relative z-10 flex h-full flex-col justify-between">
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-semibold opacity-80 uppercase tracking-wider">
                            {detectedNetwork ? networkLabel[detectedNetwork] : "Card"}
                          </span>
                        </div>
                        <div>
                          <p className="mb-1 font-mono text-base tracking-[0.2em]">
                            {form.cardNumber || "•••• •••• •••• ••••"}
                          </p>
                          <div className="flex items-end justify-between">
                            <div>
                              <p className="text-[9px] opacity-70 uppercase">Card Holder</p>
                              <p className="text-xs font-semibold">
                                {form.holderName.toUpperCase() || "YOUR NAME"}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] opacity-70 uppercase">Expires</p>
                              <p className="text-xs font-semibold">{form.expiry || "MM/YY"}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Number */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1.5">Card Number *</label>
                    <input
                      value={form.cardNumber}
                      onChange={(e) => setField("cardNumber", formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      style={{ minHeight: 0 }}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.cardNumber ? "border-red-400" : "border-border"}`}
                    />
                    {errors.cardNumber && <p className="text-[11px] text-red-500 mt-1">{errors.cardNumber}</p>}
                  </div>

                  {/* Holder Name */}
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1.5">Card Holder Name *</label>
                    <input
                      value={form.holderName}
                      onChange={(e) => setField("holderName", e.target.value)}
                      placeholder="As printed on card"
                      style={{ minHeight: 0 }}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.holderName ? "border-red-400" : "border-border"}`}
                    />
                    {errors.holderName && <p className="text-[11px] text-red-500 mt-1">{errors.holderName}</p>}
                  </div>

                  {/* Expiry + CVC */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">Expiry Date *</label>
                      <input
                        value={form.expiry}
                        onChange={(e) => setField("expiry", formatExpiry(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                        style={{ minHeight: 0 }}
                        className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.expiry ? "border-red-400" : "border-border"}`}
                      />
                      {errors.expiry && <p className="text-[11px] text-red-500 mt-1">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">CVV / CVC *</label>
                      <div className="relative">
                        <input
                          type={showCvc ? "text" : "password"}
                          value={form.cvc}
                          onChange={(e) => setField("cvc", e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="•••"
                          maxLength={4}
                          style={{ minHeight: 0 }}
                          className={`w-full rounded-xl border px-3 py-2.5 pr-9 text-sm font-mono bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.cvc ? "border-red-400" : "border-border"}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCvc(!showCvc)}
                          style={{ minHeight: 0 }}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showCvc
                            ? <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                            : <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                          }
                        </button>
                      </div>
                      {errors.cvc && <p className="text-[11px] text-red-500 mt-1">{errors.cvc}</p>}
                    </div>
                  </div>

                  {/* Save as default toggle */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => setField("saveAsDefault", !form.saveAsDefault)}
                      className={`relative h-5 w-9 rounded-full transition-colors flex-shrink-0 ${form.saveAsDefault ? "bg-primary" : "bg-border"}`}
                    >
                      <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${form.saveAsDefault ? "translate-x-4" : "translate-x-0.5"}`} />
                    </div>
                    <span className="text-sm text-foreground">Set as default payment method</span>
                  </label>

                  {/* Actions */}
                  <div className="flex gap-3 pt-1">
                    <Button
                      onClick={handleAddCard}
                      className="flex-1 h-11 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90"
                    >
                      <Check className="h-4 w-4 mr-1.5" />
                      Add Card
                    </Button>
                    <Button
                      onClick={() => { setShowForm(false); setForm(emptyForm); setErrors({}) }}
                      variant="outline"
                      className="h-11 px-5 rounded-xl border-border"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Saved Cards */}
              {cards.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-base font-semibold text-foreground">No saved cards</p>
                  <p className="text-sm text-muted-foreground mt-1">Add a card to speed up checkout</p>
                  <Button
                    onClick={() => setShowForm(true)}
                    className="mt-4 rounded-xl bg-brand-gradient text-white font-semibold hover:opacity-90"
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Your First Card
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cards.map((card) => (
                    <div
                      key={card.id}
                      className={`rounded-2xl border bg-card p-4 transition-all ${card.isDefault ? "border-primary/40 bg-primary/5" : "border-border"}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Card visual */}
                        <CardVisual card={card} />

                        {/* Actions */}
                        <div className="flex flex-col gap-2 sm:ml-auto sm:min-w-[160px]">
                          {card.isDefault ? (
                            <div className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
                              <CheckCircle2 className="h-4 w-4" />
                              Default Card
                            </div>
                          ) : (
                            <Button
                              onClick={() => handleSetDefault(card.id)}
                              variant="outline"
                              className="h-9 rounded-xl border-border text-sm font-medium"
                            >
                              <Star className="h-3.5 w-3.5 mr-1.5" />
                              Set as Default
                            </Button>
                          )}

                          {deleteId === card.id ? (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Remove this card?
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleDelete(card.id)}
                                  style={{ minHeight: 0 }}
                                  className="flex-1 rounded-lg bg-red-500 px-2 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition-colors"
                                >
                                  Remove
                                </button>
                                <button
                                  onClick={() => setDeleteId(null)}
                                  style={{ minHeight: 0 }}
                                  className="flex-1 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-medium hover:bg-secondary transition-colors"
                                >
                                  Keep
                                </button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              onClick={() => setDeleteId(card.id)}
                              variant="outline"
                              className="h-9 rounded-xl border-border text-sm font-medium text-red-500 hover:bg-red-50 hover:border-red-200"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Accepted Networks */}
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-3">Accepted Payment Networks</p>
                <div className="flex flex-wrap gap-3 items-center">
                  {(["visa", "mastercard", "mada", "amex"] as CardNetwork[]).map((n) => (
                    <div
                      key={n}
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white ${networkColor[n]}`}
                    >
                      {networkLabel[n]}
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    <Image src="/images/apple-pay.png" alt="Apple Pay" width={40} height={16} className="h-4 object-contain" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    Tabby
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    Tamara
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background shadow-lg md:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-green-400" />
          {toast}
        </div>
      )}

      <Footer />
      <BottomNav />
    </div>
  )
}
