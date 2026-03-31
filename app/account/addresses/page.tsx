"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { HeaderV2 } from "@/components/header-v2"
import { BottomNav } from "@/components/bottom-nav"
import { Footer } from "@/components/footer"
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
  Pencil,
  Trash2,
  CheckCircle2,
  Home,
  Briefcase,
  X,
  Check,
  Navigation,
  MapPinned,
  RefreshCw,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const MapPicker = dynamic(
  () => import("@/components/map-picker").then((m) => m.MapPicker),
  { ssr: false, loading: () => <div className="w-full h-[280px] rounded-xl bg-secondary animate-pulse" /> }
)

/* ─── Shared ─── */
const user = { name: "Ahmed Al-Rashidi", tier: "Gold", points: 2340 }

const navItems = [
  { label: "Dashboard", href: "/account", icon: User },
  { label: "My Orders", href: "/account/orders", icon: ShoppingBag },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "Addresses", href: "/account/addresses", icon: MapPin, active: true },
  { label: "Payment Methods", href: "/account/payment", icon: CreditCard },
  { label: "Profile & Settings", href: "/account/profile", icon: User },
  { label: "Notifications", href: "/account/notifications", icon: Bell },
  { label: "Rewards & Points", href: "/account/rewards", icon: Gift },
  { label: "Security", href: "/account/security", icon: Shield },
]

/* ─── Types ─── */
type Address = {
  id: number
  label: "Home" | "Work" | "Other"
  name: string
  phone: string
  // National Address fields (Saudi Arabia mandatory)
  buildingNo: string
  streetName: string
  secondaryNo: string
  unitNo: string
  district: string
  city: string
  postalCode: string
  // Map pin
  lat: number
  lng: number
  isDefault: boolean
}

const emptyForm = {
  label: "Home" as Address["label"],
  name: "",
  phone: "",
  shortCode: "",      // e.g. "3452 6781 12213" — National Address short code
  buildingNo: "",
  streetName: "",
  secondaryNo: "",
  unitNo: "",
  district: "",
  city: "",
  postalCode: "",
  lat: 24.7136,
  lng: 46.6753,
  mapSynced: false,   // true when fields were last filled from map
}

const initialAddresses: Address[] = [
  {
    id: 1,
    label: "Home",
    name: "Ahmed Al-Rashidi",
    phone: "+966 55 123 4567",
    buildingNo: "3452",
    streetName: "Prince Mohammed bin Abdulaziz",
    secondaryNo: "6781",
    unitNo: "12",
    district: "Al Olaya",
    city: "Riyadh",
    postalCode: "12213",
    lat: 24.7136,
    lng: 46.6753,
    isDefault: true,
  },
  {
    id: 2,
    label: "Work",
    name: "Ahmed Al-Rashidi",
    phone: "+966 55 123 4567",
    buildingNo: "7823",
    streetName: "King Fahd Road",
    secondaryNo: "4521",
    unitNo: "301",
    district: "Al Malaz",
    city: "Riyadh",
    postalCode: "12432",
    lat: 24.6748,
    lng: 46.6942,
    isDefault: false,
  },
]

/* ─── Sidebar ─── */
function SidebarNav() {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      <div className="rounded-2xl border border-border bg-card p-4 sticky top-24">
        <div className="flex items-center gap-3 pb-4 border-b border-border mb-3">
          <div className="h-11 w-11 rounded-full bg-brand-gradient flex items-center justify-center text-white font-bold text-base flex-shrink-0">
            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              {user.tier} Member
            </span>
          </div>
        </div>
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
                {item.active && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
              </a>
            )
          })}
          <div className="pt-2 border-t border-border mt-2">
            <a
              href="/login"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </a>
          </div>
        </nav>
      </div>
    </aside>
  )
}

/* ─── Address Form ─── */
function AddressForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<typeof emptyForm>
  onSave: (data: typeof emptyForm) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({ ...emptyForm, ...initial })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof emptyForm, string>>>({})
  const [locating, setLocating] = useState(false)
  const [geocoding, setGeocoding] = useState(false)

  const set = (key: keyof typeof emptyForm, val: string | number | boolean, fromMap = false) => {
    setForm((f) => ({
      ...f,
      [key]: val,
      // if user manually edits a field that was synced, mark as un-synced
      mapSynced: fromMap ? f.mapSynced : false,
    }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  // Called when map returns geocoded data — fills fields and marks synced
  const handleGeocode = (addr: Partial<{
    streetName: string; district: string; city: string
    postalCode: string; buildingNo: string; secondaryNo: string
  }>) => {
    setGeocoding(false)
    setForm((f) => {
      const next = { ...f, mapSynced: true }
      if (addr.streetName) next.streetName = addr.streetName
      if (addr.district)   next.district   = addr.district
      if (addr.city)       next.city        = addr.city
      if (addr.postalCode) next.postalCode  = addr.postalCode
      if (addr.buildingNo) next.buildingNo  = addr.buildingNo
      // Auto-compose short code from what we have
      const bNo   = addr.buildingNo  || f.buildingNo
      const secNo = f.secondaryNo
      const post  = addr.postalCode  || f.postalCode
      if (bNo || secNo || post) {
        next.shortCode = [bNo, secNo, post].filter(Boolean).join(" ")
      }
      return next
    })
  }

  // When short code is typed manually, try to parse it into parts
  const handleShortCode = (val: string) => {
    const clean = val.replace(/[^\d\s]/g, "")
    set("shortCode", clean)
    const parts = clean.trim().split(/\s+/)
    if (parts.length >= 1 && parts[0]) set("buildingNo",  parts[0].slice(0, 4))
    if (parts.length >= 2 && parts[1]) set("secondaryNo", parts[1].slice(0, 4))
    if (parts.length >= 3 && parts[2]) set("postalCode",  parts[2].slice(0, 5))
  }

  // When individual national address fields change, sync the short code
  const setNAField = (key: "buildingNo" | "secondaryNo" | "postalCode", val: string) => {
    setForm((f) => {
      const next = { ...f, [key]: val, mapSynced: false }
      next.shortCode = [
        key === "buildingNo"  ? val : f.buildingNo,
        key === "secondaryNo" ? val : f.secondaryNo,
        key === "postalCode"  ? val : f.postalCode,
      ].filter(Boolean).join(" ")
      return next
    })
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const validate = () => {
    const e: typeof errors = {}
    if (!form.name.trim())       e.name        = "Full name is required"
    if (!form.phone.trim())      e.phone       = "Phone number is required"
    if (!form.buildingNo.trim()) e.buildingNo  = "Building number is required"
    if (!form.streetName.trim()) e.streetName  = "Street name is required"
    if (!form.secondaryNo.trim()) e.secondaryNo = "Secondary number is required"
    if (!form.district.trim())   e.district    = "District is required"
    if (!form.city.trim())       e.city        = "City is required"
    if (!form.postalCode.trim()) e.postalCode  = "Postal code is required"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleGeolocate = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    setGeocoding(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set("lat", pos.coords.latitude, true)
        set("lng", pos.coords.longitude, true)
        setLocating(false)
        // geocoding will be triggered by map's onGeocode callback when marker moves
      },
      () => { setLocating(false); setGeocoding(false) }
    )
  }

  const labelIcons = { Home, Work: Briefcase, Other: MapPin }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-6">

      {/* ── 1. Map on top ── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-foreground">Pin Your Location</p>
          <button
            onClick={handleGeolocate}
            style={{ minHeight: 0 }}
            disabled={locating}
            className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
          >
            <Navigation className={`h-3.5 w-3.5 ${locating ? "animate-pulse" : ""}`} />
            {locating ? "Locating..." : "Use My Location"}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Click or drag the pin on the map — address fields below will fill automatically.
        </p>
        <MapPicker
          lat={form.lat}
          lng={form.lng}
          onChange={(lat, lng) => {
            set("lat", lat, true)
            set("lng", lng, true)
            setGeocoding(true)
          }}
          onGeocode={handleGeocode}
        />
        <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-xs text-muted-foreground font-mono">
              {form.lat.toFixed(6)}, {form.lng.toFixed(6)}
            </span>
          </div>
          {geocoding && (
            <div className="flex items-center gap-1 text-[11px] text-primary">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Filling address...
            </div>
          )}
          {form.mapSynced && !geocoding && (
            <div className="flex items-center gap-1 text-[11px] text-green-600">
              <MapPinned className="h-3 w-3" />
              Filled from map
            </div>
          )}
        </div>
      </div>

      {/* ── 2. Address Type ── */}
      <div>
        <p className="text-sm font-semibold text-foreground mb-2">Address Type</p>
        <div className="flex gap-2">
          {(["Home", "Work", "Other"] as Address["label"][]).map((lbl) => {
            const Icon = labelIcons[lbl]
            return (
              <button
                key={lbl}
                onClick={() => set("label", lbl)}
                style={{ minHeight: 0 }}
                className={`flex items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-sm font-medium transition-all ${
                  form.label === lbl
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── 3. Contact Info ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1.5">Full Name *</label>
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Ahmed Al-Rashidi"
            style={{ minHeight: 0 }}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.name ? "border-red-400" : "border-border"}`}
          />
          {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1.5">Phone Number *</label>
          <input
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+966 5X XXX XXXX"
            style={{ minHeight: 0 }}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.phone ? "border-red-400" : "border-border"}`}
          />
          {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
        </div>
      </div>

      {/* ── 4. National Address Short Code ── */}
      <div>
        <label className="block text-xs font-semibold text-foreground mb-1">
          National Address Short Code
          <span className="font-normal text-muted-foreground ml-1">— auto-filled from map or enter manually</span>
        </label>
        <p className="text-[11px] text-muted-foreground mb-2">
          Format: Building No (4) + Secondary No (4) + Postal Code (5), e.g. <span className="font-mono font-semibold">3452 6781 12213</span>
        </p>
        <div className="relative">
          <input
            value={form.shortCode}
            onChange={(e) => handleShortCode(e.target.value)}
            placeholder="e.g. 3452 6781 12213"
            style={{ minHeight: 0 }}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 pr-24 ${
              form.mapSynced ? "border-green-400 bg-green-50/30" : "border-border"
            }`}
          />
          {form.mapSynced && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-semibold text-green-600">
              <MapPinned className="h-3 w-3" /> from map
            </span>
          )}
        </div>
      </div>

      {/* ── 5. National Address Fields ── */}
      <div className="space-y-3">
        <p className="text-sm font-bold text-foreground">National Address Details</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Building Number * <span className="font-normal text-muted-foreground">(4 digits)</span>
            </label>
            <input
              value={form.buildingNo}
              onChange={(e) => setNAField("buildingNo", e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="e.g. 3452"
              maxLength={4}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.buildingNo ? "border-green-400" : errors.buildingNo ? "border-red-400" : "border-border"
              }`}
            />
            {errors.buildingNo && <p className="text-[11px] text-red-500 mt-1">{errors.buildingNo}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Street Name *</label>
            <input
              value={form.streetName}
              onChange={(e) => set("streetName", e.target.value)}
              placeholder="e.g. King Fahd Road"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.streetName ? "border-green-400" : errors.streetName ? "border-red-400" : "border-border"
              }`}
            />
            {errors.streetName && <p className="text-[11px] text-red-500 mt-1">{errors.streetName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Secondary Number * <span className="font-normal text-muted-foreground">(4 digits)</span>
            </label>
            <input
              value={form.secondaryNo}
              onChange={(e) => setNAField("secondaryNo", e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="e.g. 6781"
              maxLength={4}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${errors.secondaryNo ? "border-red-400" : "border-border"}`}
            />
            {errors.secondaryNo && <p className="text-[11px] text-red-500 mt-1">{errors.secondaryNo}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Unit Number <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <input
              value={form.unitNo}
              onChange={(e) => set("unitNo", e.target.value)}
              placeholder="e.g. Apt 5, Office 301"
              style={{ minHeight: 0 }}
              className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">District *</label>
            <input
              value={form.district}
              onChange={(e) => set("district", e.target.value)}
              placeholder="e.g. Al Olaya"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.district ? "border-green-400" : errors.district ? "border-red-400" : "border-border"
              }`}
            />
            {errors.district && <p className="text-[11px] text-red-500 mt-1">{errors.district}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">City *</label>
            <input
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="e.g. Riyadh"
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.city ? "border-green-400" : errors.city ? "border-red-400" : "border-border"
              }`}
            />
            {errors.city && <p className="text-[11px] text-red-500 mt-1">{errors.city}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Postal Code * <span className="font-normal text-muted-foreground">(5 digits)</span>
            </label>
            <input
              value={form.postalCode}
              onChange={(e) => setNAField("postalCode", e.target.value.replace(/\D/g, "").slice(0, 5))}
              placeholder="e.g. 12213"
              maxLength={5}
              style={{ minHeight: 0 }}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                form.mapSynced && form.postalCode ? "border-green-400" : errors.postalCode ? "border-red-400" : "border-border"
              }`}
            />
            {errors.postalCode && <p className="text-[11px] text-red-500 mt-1">{errors.postalCode}</p>}
          </div>
        </div>

        {/* Sync status hint */}
        {form.mapSynced ? (
          <p className="text-[11px] text-green-600 flex items-center gap-1">
            <MapPinned className="h-3 w-3" />
            Fields highlighted in green were filled from the map. You can still edit them manually.
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            Click on the map above to auto-fill address fields from your pin location.
          </p>
        )}
      </div>

      {/* ── Actions ── */}
      <div className="flex gap-3 pt-1">
        <Button
          onClick={() => { if (validate()) onSave(form) }}
          className="flex-1 h-11 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity"
        >
          <Check className="h-4 w-4 mr-1.5" />
          Save Address
        </Button>
        <Button
          onClick={onCancel}
          variant="outline"
          className="h-11 px-5 rounded-xl border-border font-medium"
        >
          <X className="h-4 w-4 mr-1.5" />
          Cancel
        </Button>
      </div>
    </div>
  )
}

/* ─── Address Card ─── */
function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: {
  address: Address
  onEdit: () => void
  onDelete: () => void
  onSetDefault: () => void
}) {
  const labelIcons = { Home, Work: Briefcase, Other: MapPin }
  const Icon = labelIcons[address.label]

  return (
    <div className={`relative rounded-2xl border-2 bg-card p-4 transition-all ${address.isDefault ? "border-primary" : "border-border"}`}>
      {address.isDefault && (
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
          <CheckCircle2 className="h-3 w-3" /> Default
        </span>
      )}

      <div className="flex items-center gap-2 mb-3">
        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${address.isDefault ? "bg-primary/10" : "bg-secondary"}`}>
          <Icon className={`h-4 w-4 ${address.isDefault ? "text-primary" : "text-muted-foreground"}`} />
        </div>
        <span className="text-sm font-bold text-foreground">{address.label}</span>
      </div>

      <div className="space-y-0.5 mb-3">
        <p className="text-sm font-semibold text-foreground">{address.name}</p>
        <p className="text-xs text-muted-foreground">{address.phone}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {address.buildingNo} {address.streetName}
        </p>
        <p className="text-xs text-muted-foreground">
          {address.district}, {address.city} {address.postalCode}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1 font-mono">
          NA: {address.buildingNo} {address.secondaryNo} {address.postalCode}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {!address.isDefault && (
          <button
            onClick={onSetDefault}
            style={{ minHeight: 0 }}
            className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
          >
            <CheckCircle2 className="h-3 w-3" />
            Set as Default
          </button>
        )}
        <button
          onClick={onEdit}
          style={{ minHeight: 0 }}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
        {!address.isDefault && (
          <button
            onClick={onDelete}
            style={{ minHeight: 0 }}
            className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            Delete
          </button>
        )}
      </div>
    </div>
  )
}

/* ─── Page ─── */
export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses)
  const [mode, setMode] = useState<"list" | "add" | "edit">("list")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [savedMsg, setSavedMsg] = useState(false)

  const editingAddress = addresses.find((a) => a.id === editingId)

  const handleSave = (data: typeof emptyForm) => {
    if (mode === "add") {
      setAddresses((prev) => [
        ...prev,
        { ...data, id: Date.now(), isDefault: prev.length === 0 },
      ])
    } else if (mode === "edit" && editingId) {
      setAddresses((prev) =>
        prev.map((a) => (a.id === editingId ? { ...a, ...data } : a))
      )
    }
    setMode("list")
    setEditingId(null)
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 3000)
  }

  const handleDelete = (id: number) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id))
    setDeleteConfirmId(null)
  }

  const handleSetDefault = (id: number) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })))
  }

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24 md:pb-10">
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">Home</a>
          <ChevronRight className="h-3 w-3" />
          <a href="/account" className="hover:text-primary transition-colors">Account</a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Addresses</span>
        </nav>

        <div className="flex gap-6">
          <SidebarNav />

          <div className="flex-1 min-w-0 space-y-5">

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-foreground">Saved Addresses</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{addresses.length} address{addresses.length !== 1 ? "es" : ""} saved</p>
              </div>
              {mode === "list" && (
                <Button
                  onClick={() => setMode("add")}
                  className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90 transition-opacity px-4"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add New Address
                </Button>
              )}
            </div>

            {savedMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                Address saved successfully.
              </div>
            )}

            {(mode === "add" || mode === "edit") && (
              <div>
                <h2 className="text-base font-bold text-foreground mb-3">
                  {mode === "add" ? "Add New Address" : "Edit Address"}
                </h2>
                <AddressForm
                  initial={
                    mode === "edit" && editingAddress
                      ? {
                          label: editingAddress.label,
                          name: editingAddress.name,
                          phone: editingAddress.phone,
                          buildingNo: editingAddress.buildingNo,
                          streetName: editingAddress.streetName,
                          secondaryNo: editingAddress.secondaryNo,
                          unitNo: editingAddress.unitNo,
                          district: editingAddress.district,
                          city: editingAddress.city,
                          postalCode: editingAddress.postalCode,
                          lat: editingAddress.lat,
                          lng: editingAddress.lng,
                        }
                      : undefined
                  }
                  onSave={handleSave}
                  onCancel={() => { setMode("list"); setEditingId(null) }}
                />
              </div>
            )}

            {mode === "list" && (
              <>
                {addresses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary mb-4">
                      <MapPin className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-1">No saved addresses</h3>
                    <p className="text-sm text-muted-foreground mb-5">Add a delivery address for faster checkout.</p>
                    <Button
                      onClick={() => setMode("add")}
                      className="h-10 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90 px-5"
                    >
                      <Plus className="h-4 w-4 mr-1.5" />
                      Add Address
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                      <div key={address.id}>
                        {deleteConfirmId === address.id ? (
                          <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-5 space-y-3">
                            <p className="text-sm font-semibold text-red-700">Delete this address?</p>
                            <p className="text-xs text-red-500">{address.streetName}, {address.city}</p>
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleDelete(address.id)}
                                className="flex-1 h-9 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600"
                              >
                                Yes, Delete
                              </Button>
                              <Button
                                onClick={() => setDeleteConfirmId(null)}
                                variant="outline"
                                className="flex-1 h-9 rounded-xl border-red-200 text-red-500 text-sm font-semibold hover:bg-red-100"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <AddressCard
                            address={address}
                            onEdit={() => { setEditingId(address.id); setMode("edit") }}
                            onDelete={() => setDeleteConfirmId(address.id)}
                            onSetDefault={() => handleSetDefault(address.id)}
                          />
                        )}
                      </div>
                    ))}

                    <button
                      onClick={() => setMode("add")}
                      style={{ minHeight: 0 }}
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card p-8 text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
                    >
                      <Plus className="h-6 w-6" />
                      <span className="text-sm font-medium">Add New Address</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
