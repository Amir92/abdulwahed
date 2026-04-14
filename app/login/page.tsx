"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Eye,
  EyeOff,
  Phone,
  Mail,
  Lock,
  ChevronRight,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react"

type Tab = "email" | "phone"
type Mode = "login" | "register" | "forgot"

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("phone")
  const [mode, setMode] = useState<Mode>("login")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // Fields
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [otp, setOtp] = useState(["", "", "", ""])
  const [otpSent, setOtpSent] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)

  // Validation
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const phoneValid = phone.replace(/\D/g, "").length >= 9
  const passwordValid = password.length >= 8
  const confirmValid = confirmPassword === password && confirmPassword.length > 0
  const otpComplete = otp.every((d) => d !== "")

  const canLogin =
    tab === "email"
      ? emailValid && passwordValid
      : otpSent
      ? otpComplete
      : phoneValid

  const canRegister =
    tab === "email"
      ? fullName.trim().length > 1 && emailValid && passwordValid && confirmValid && agreed
      : otpSent
      ? otpComplete && fullName.trim().length > 1 && agreed
      : phoneValid && fullName.trim().length > 1

  const canForgot =
    tab === "email" ? emailValid : otpSent ? otpComplete : phoneValid

  const handleOtpChange = (val: string, idx: number) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < 3) {
      const el = document.getElementById(`otp-${idx + 1}`)
      el?.focus()
    }
  }

  useEffect(() => {
    if (resendTimer <= 0) return
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [resendTimer])

  const handleOtpKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus()
    }
  }

  const handleSendOtp = () => {
    setOtpSent(true)
    setResendTimer(60)
  }

  const handleResendOtp = () => {
    setResendTimer(60)
    setOtp(["", "", "", ""])
  }

  const title =
    mode === "login"
      ? "Welcome back"
      : mode === "register"
      ? "Create account"
      : "Reset password"

  const subtitle =
    mode === "login"
      ? "Sign in to your Abdulwahed account"
      : mode === "register"
      ? "Join thousands of happy shoppers"
      : "We&apos;ll help you recover access"

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="hidden md:flex bg-brand-gradient animate-gradient text-white text-xs items-center justify-center gap-6 py-2 px-4">
        <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> 100% Genuine Products</span>
        <span className="opacity-40">|</span>
        <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Secure & Encrypted Checkout</span>
      </div>

      {/* Header */}
      <header className="border-b border-border bg-card px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back to shop</span>
        </Link>
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo.png"
            alt="Abdulwahed"
            width={120}
            height={40}
            className="h-9 w-auto object-contain"
          />
        </Link>
        <div className="w-24" />
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-md">

          {/* Card */}
          <div className="rounded-2xl border border-border bg-card shadow-sm p-6 md:p-8">

            {/* Title */}
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "login"
                  ? "Sign in to your Abdulwahed account"
                  : mode === "register"
                  ? "Join thousands of happy shoppers"
                  : "We'll help you recover access"}
              </p>
            </div>

            {/* Tabs — Email / Phone */}
            <div className="mb-5 flex rounded-xl bg-secondary p-1 gap-1">
              <button
                onClick={() => { setTab("phone"); setOtpSent(false); setResendTimer(0) }}
                style={{ minHeight: 0 }}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                  tab === "phone" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Phone className="h-3.5 w-3.5" /> Phone
              </button>
              <button
                onClick={() => { setTab("email"); setOtpSent(false); setResendTimer(0) }}
                style={{ minHeight: 0 }}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                  tab === "email" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </button>
            </div>

            <div className="space-y-4">

              {/* Full name (register only) */}
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Full Name</label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ minHeight: 0 }}
                    className="w-full rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              )}

              {/* Email input */}
              {tab === "email" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border bg-secondary pl-10 pr-4 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* Phone input */}
              {tab === "phone" && !otpSent && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Mobile Number</label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm font-medium flex-shrink-0">
                      <Image src="/images/saudi-flag.png" alt="SA" width={18} height={18} className="h-4 w-4 rounded-sm object-cover" />
                      <span className="text-foreground">+966</span>
                    </div>
                    <input
                      type="tel"
                      placeholder="5X XXX XXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))}
                      style={{ minHeight: 0 }}
                      className="flex-1 rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* OTP fields (phone mode after send) */}
              {tab === "phone" && otpSent && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground">Enter OTP</label>
                    <button
                      onClick={() => setOtpSent(false)}
                      style={{ minHeight: 0 }}
                      className="text-xs text-primary hover:underline"
                    >
                      Change number
                    </button>
                  </div>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Code sent to <span className="font-semibold text-foreground">+966 {phone}</span>
                  </p>
                  <div className="flex gap-3 justify-center">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(e.target.value, idx)}
                        onKeyDown={(e) => handleOtpKey(e, idx)}
                        style={{ minHeight: 0 }}
                        className={`h-12 w-12 rounded-xl border-2 bg-secondary text-center text-lg font-bold outline-none transition-all ${
                          digit ? "border-primary text-foreground" : "border-border text-muted-foreground"
                        } focus:border-primary focus:ring-2 focus:ring-primary/20`}
                      />
                    ))}
                  </div>
                  <div className="mt-3 text-center">
                    <button
                      disabled={resendTimer > 0}
                      onClick={handleResendOtp}
                      style={{ minHeight: 0 }}
                      className={`text-xs ${
                        resendTimer > 0
                          ? "text-muted-foreground cursor-not-allowed"
                          : "text-muted-foreground hover:text-primary"
                      }`}
                    >
                      Didn&apos;t receive?{" "}
                      <span className={resendTimer > 0 ? "text-muted-foreground" : "text-primary font-semibold"}>
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Password (email mode, login / register / forgot new password) */}
              {tab === "email" && mode !== "forgot" && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground">Password</label>
                    {mode === "login" && (
                      <button
                        onClick={() => setMode("forgot")}
                        style={{ minHeight: 0 }}
                        className="text-xs text-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder={mode === "register" ? "Min 8 characters" : "Enter your password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border bg-secondary pl-10 pr-10 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {mode === "register" && password.length > 0 && (
                    <PasswordStrength password={password} />
                  )}
                </div>
              )}

              {/* Confirm password (register only) */}
              {tab === "email" && mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      placeholder="Repeat your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={{ minHeight: 0 }}
                      className={`w-full rounded-xl border bg-secondary pl-10 pr-10 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 ${
                        confirmPassword.length > 0
                          ? confirmValid
                            ? "border-green-500 focus:border-green-500"
                            : "border-destructive focus:border-destructive"
                          : "border-border focus:border-primary"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword.length > 0 && !confirmValid && (
                    <p className="mt-1 text-[11px] text-destructive">Passwords do not match</p>
                  )}
                </div>
              )}

              {/* Forgot password — new password fields */}
              {tab === "email" && mode === "forgot" && (
                <p className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 text-sm text-muted-foreground">
                  Enter your email above and we will send you a link to reset your password.
                </p>
              )}

              {/* Terms (register only) */}
              {mode === "register" && (
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    style={{ minHeight: 0 }}
                    className="mt-0.5 h-4 w-4 rounded border-border accent-primary flex-shrink-0"
                  />
                  <span className="text-xs text-muted-foreground leading-relaxed">
                    I agree to the{" "}
                    <a href="#" className="text-primary hover:underline font-medium">Terms of Service</a>
                    {" "}and{" "}
                    <a href="#" className="text-primary hover:underline font-medium">Privacy Policy</a>
                  </span>
                </label>
              )}

              {/* Primary CTA */}
              {tab === "phone" && !otpSent ? (
                <Button
                  onClick={handleSendOtp}
                  disabled={!phoneValid || (mode === "register" && fullName.trim().length < 2)}
                  className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  Send OTP
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  asChild={
                    (mode === "login" && canLogin) ||
                    (mode === "register" && canRegister) ||
                    (mode === "forgot" && canForgot)
                  }
                  disabled={
                    !(mode === "login"
                      ? canLogin
                      : mode === "register"
                      ? canRegister
                      : canForgot)
                  }
                  className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  {(mode === "login" && canLogin) || (mode === "register" && canRegister) || (mode === "forgot" && canForgot) ? (
                    <Link href={mode === "register" ? "/" : mode === "forgot" ? "/login" : "/"}>
                      {mode === "login"
                        ? "Sign In"
                        : mode === "register"
                        ? "Create Account"
                        : "Send Reset Link"}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  ) : (
                    <span>
                      {mode === "login"
                        ? "Sign In"
                        : mode === "register"
                        ? "Create Account"
                        : "Send Reset Link"}
                      <ChevronRight className="ml-1 h-4 w-4 inline" />
                    </span>
                  )}
                </Button>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">or continue with</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Social buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  style={{ minHeight: 0 }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Google
                </button>
                <button
                  style={{ minHeight: 0 }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-foreground">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  Apple
                </button>
              </div>
            </div>
          </div>

          {/* Switch mode links */}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button onClick={() => { setMode("register"); setOtpSent(false) }} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
                  Create one
                </button>
              </>
            ) : mode === "register" ? (
              <>
                Already have an account?{" "}
                <button onClick={() => { setMode("login"); setOtpSent(false) }} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
                  Sign in
                </button>
              </>
            ) : (
              <>
                Remembered your password?{" "}
                <button onClick={() => { setMode("login"); setOtpSent(false) }} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
                  Sign in
                </button>
              </>
            )}
          </p>

          {/* Trust badges */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /> SSL Secured</span>
            <span className="opacity-30">|</span>
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /> Data Protected</span>
            <span className="opacity-30">|</span>
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /> PCI Compliant</span>
          </div>
        </div>
      </main>
    </div>
  )
}

/* ─── Password strength meter ─── */
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length

  const label = ["Weak", "Fair", "Good", "Strong"][score - 1] ?? "Weak"
  const color =
    score <= 1 ? "bg-destructive" : score === 2 ? "bg-amber-500" : score === 3 ? "bg-yellow-500" : "bg-green-500"
  const textColor =
    score <= 1 ? "text-destructive" : score === 2 ? "text-amber-500" : score === 3 ? "text-yellow-600" : "text-green-600"

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? color : "bg-border"}`}
          />
        ))}
      </div>
      <p className={`mt-1 text-[11px] font-medium ${textColor}`}>{label} password</p>
    </div>
  )
}
