"use client"

import { useState, useRef } from "react"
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
  Star,
  Pencil,
  Camera,
  Check,
  X,
  Eye,
  EyeOff,
  Smartphone,
  Mail,
  Lock,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Moon,
  Sun,
  Globe,
} from "lucide-react"

/* ─── Mock Data ─── */
const user = {
  name: "Ahmed Al-Rashidi",
  email: "ahmed@example.com",
  phone: "+966 55 123 4567",
  avatar: null as string | null,
  memberSince: "March 2023",
  tier: "Gold",
  points: 2340,
  gender: "Male",
  dob: "1990-06-15",
  language: "English",
}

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

/* ─── Password Strength ─── */
function getPasswordStrength(pw: string) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { label: "Weak", color: "bg-red-500", width: "25%" }
  if (score === 2) return { label: "Fair", color: "bg-amber-500", width: "50%" }
  if (score === 3) return { label: "Good", color: "bg-blue-500", width: "75%" }
  return { label: "Strong", color: "bg-green-500", width: "100%" }
}

/* ─── Sidebar Nav ─── */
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

/* ─── Toast ─── */
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-foreground px-4 py-3 text-sm font-medium text-background shadow-xl animate-slide-up">
      <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
      {message}
      <button onClick={onClose} style={{ minHeight: 0 }} className="ml-1 text-background/60 hover:text-background">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

/* ─── Section Card ─── */
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-bold text-foreground">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

/* ─── Page ─── */
export default function ProfilePage() {
  const fileRef = useRef<HTMLInputElement>(null)

  // Personal info
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone)
  const [gender, setGender] = useState(user.gender)
  const [dob, setDob] = useState(user.dob)
  const [avatar, setAvatar] = useState<string | null>(user.avatar)
  const [infoSaved, setInfoSaved] = useState(false)

  // Password
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [confirmPw, setConfirmPw] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pwError, setPwError] = useState("")

  // Notifications
  const [notifs, setNotifs] = useState({
    orderUpdates: true,
    promotions: true,
    newArrivals: false,
    sms: true,
    email: true,
    push: false,
  })

  // Preferences
  const [language, setLanguage] = useState(user.language)

  // Delete account
  const [showDelete, setShowDelete] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState("")

  // Toast
  const [toast, setToast] = useState("")
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000) }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setAvatar(url)
    }
  }

  const handleSaveInfo = () => {
    setInfoSaved(true)
    showToast("Profile updated successfully")
    setTimeout(() => setInfoSaved(false), 2000)
  }

  const handleChangePassword = () => {
    setPwError("")
    if (!currentPw) { setPwError("Please enter your current password"); return }
    if (newPw.length < 8) { setPwError("New password must be at least 8 characters"); return }
    if (newPw !== confirmPw) { setPwError("Passwords do not match"); return }
    setCurrentPw(""); setNewPw(""); setConfirmPw("")
    showToast("Password changed successfully")
  }

  const pwStrength = getPasswordStrength(newPw)

  const toggleNotif = (key: keyof typeof notifs) => {
    setNotifs((n) => ({ ...n, [key]: !n[key] }))
  }

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />
      <CategoryNav />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Profile &amp; Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your personal information and preferences</p>
        </div>

        <div className="flex gap-6 items-start">
          <SidebarNav active="Profile & Settings" />

          <div className="flex-1 min-w-0 space-y-5">

            {/* ── Avatar + Name ── */}
            <SectionCard title="Personal Information">
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-shrink-0">
                  <div className="h-20 w-20 rounded-full bg-brand-gradient flex items-center justify-center overflow-hidden">
                    {avatar ? (
                      <Image src={avatar} alt="Avatar" width={80} height={80} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-white">
                        {name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    style={{ minHeight: 0 }}
                    className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-card border-2 border-border shadow-sm hover:bg-secondary transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5 text-foreground" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </div>
                <div>
                  <p className="font-bold text-foreground">{name}</p>
                  <p className="text-xs text-muted-foreground">{email}</p>
                  <button
                    onClick={() => fileRef.current?.click()}
                    style={{ minHeight: 0 }}
                    className="mt-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    Change photo
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Full Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ minHeight: 0 }}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Email Address
                    <span className="ml-2 inline-flex items-center gap-0.5 rounded-full bg-green-100 px-1.5 py-0.5 text-[9px] font-bold text-green-700">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                    </span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Phone Number
                    <span className="ml-2 inline-flex items-center gap-0.5 rounded-full bg-green-100 px-1.5 py-0.5 text-[9px] font-bold text-green-700">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                    </span>
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    style={{ minHeight: 0 }}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  onClick={handleSaveInfo}
                  className="h-10 px-6 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity"
                >
                  {infoSaved ? <><Check className="h-4 w-4 mr-1.5" /> Saved</> : "Save Changes"}
                </Button>
              </div>
            </SectionCard>

            {/* ── Change Password ── */}
            <SectionCard title="Change Password">
              <div className="space-y-4 max-w-md">
                {/* Current */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Current Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder="Enter current password"
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                    <button
                      onClick={() => setShowCurrent(!showCurrent)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* New */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="Minimum 8 characters"
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                    <button
                      onClick={() => setShowNew(!showNew)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {newPw.length > 0 && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-muted-foreground">Password strength</span>
                        <span className={`text-[11px] font-semibold ${
                          pwStrength.label === "Weak" ? "text-red-500" :
                          pwStrength.label === "Fair" ? "text-amber-500" :
                          pwStrength.label === "Good" ? "text-blue-500" : "text-green-600"
                        }`}>{pwStrength.label}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${pwStrength.color}`}
                          style={{ width: pwStrength.width }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="Re-enter new password"
                      style={{ minHeight: 0 }}
                      className={`w-full rounded-xl border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                        confirmPw && confirmPw !== newPw ? "border-red-400" : "border-border"
                      }`}
                    />
                    <button
                      onClick={() => setShowConfirm(!showConfirm)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPw && confirmPw !== newPw && (
                    <p className="text-[11px] text-red-500 mt-1">Passwords do not match</p>
                  )}
                </div>

                {pwError && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> {pwError}
                  </p>
                )}

                <Button
                  onClick={handleChangePassword}
                  className="h-10 px-6 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity"
                >
                  <Lock className="h-4 w-4 mr-1.5" />
                  Update Password
                </Button>
              </div>
            </SectionCard>

            {/* ── Notification Preferences ── */}
            <SectionCard title="Notification Preferences">
              <div className="space-y-1">
                {/* Channels */}
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Channels</p>
                {[
                  { key: "sms" as const, icon: Smartphone, label: "SMS", desc: "Order updates and OTPs via text message" },
                  { key: "email" as const, icon: Mail, label: "Email", desc: "Receipts, promotions and account alerts" },
                  { key: "push" as const, icon: Bell, label: "Push Notifications", desc: "Real-time alerts on your device" },
                ].map(({ key, icon: Icon, label, desc }) => (
                  <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{label}</p>
                        <p className="text-[11px] text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleNotif(key)}
                      style={{ minHeight: 0 }}
                      className={`relative h-6 w-11 rounded-full transition-colors flex-shrink-0 ${notifs[key] ? "bg-primary" : "bg-border"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${notifs[key] ? "left-[22px]" : "left-0.5"}`} />
                    </button>
                  </div>
                ))}

                {/* Topics */}
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-5 mb-3">Topics</p>
                {[
                  { key: "orderUpdates" as const, label: "Order Updates", desc: "Shipping, delivery and status changes" },
                  { key: "promotions" as const, label: "Promotions & Offers", desc: "Exclusive deals, coupons and sales" },
                  { key: "newArrivals" as const, label: "New Arrivals", desc: "Latest products in your favourite categories" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{label}</p>
                      <p className="text-[11px] text-muted-foreground">{desc}</p>
                    </div>
                    <button
                      onClick={() => toggleNotif(key)}
                      style={{ minHeight: 0 }}
                      className={`relative h-6 w-11 rounded-full transition-colors flex-shrink-0 ${notifs[key] ? "bg-primary" : "bg-border"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${notifs[key] ? "left-[22px]" : "left-0.5"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* ── Preferences ── */}
            <SectionCard title="App Preferences">
              <div className="space-y-4">
                {/* Language */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Language</p>
                      <p className="text-[11px] text-muted-foreground">Choose your preferred language</p>
                    </div>
                  </div>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-xl border border-border px-3 py-1.5 text-sm bg-secondary outline-none focus:border-primary"
                  >
                    <option>English</option>
                    <option>العربية</option>
                  </select>
                </div>
              </div>
            </SectionCard>

            {/* ── Danger Zone ── */}
            <div className="rounded-2xl border border-destructive/30 bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-destructive/20 bg-destructive/5">
                <h2 className="font-bold text-destructive">Danger Zone</h2>
              </div>
              <div className="p-5">
                {!showDelete ? (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Delete Account</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Permanently delete your account and all data. This cannot be undone.
                      </p>
                    </div>
                    <Button
                      onClick={() => setShowDelete(true)}
                      variant="outline"
                      style={{ minHeight: 0 }}
                      className="h-9 px-4 rounded-xl border-destructive/40 text-destructive hover:bg-destructive/5 flex-shrink-0 text-sm font-semibold"
                    >
                      <Trash2 className="h-4 w-4 mr-1.5" />
                      Delete
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                      <p className="text-sm font-semibold">This action is permanent and cannot be undone.</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      All your orders, wishlist, addresses and personal data will be permanently deleted.
                      Type <span className="font-bold font-mono text-foreground">DELETE</span> to confirm.
                    </p>
                    <input
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder='Type "DELETE" to confirm'
                      style={{ minHeight: 0 }}
                      className="w-full max-w-xs rounded-xl border border-destructive/40 px-3 py-2 text-sm bg-secondary outline-none focus:border-destructive"
                    />
                    <div className="flex gap-2">
                      <Button
                        disabled={deleteConfirm !== "DELETE"}
                        style={{ minHeight: 0 }}
                        className="h-9 px-4 rounded-xl bg-destructive text-white font-semibold text-sm hover:bg-destructive/90 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Confirm Delete
                      </Button>
                      <Button
                        onClick={() => { setShowDelete(false); setDeleteConfirm("") }}
                        variant="outline"
                        style={{ minHeight: 0 }}
                        className="h-9 px-4 rounded-xl text-sm font-medium"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
      <Footer />
      <BottomNav />
    </div>
  )
}
