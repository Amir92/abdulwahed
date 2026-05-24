"use client"

import { Suspense, useState, useEffect } from "react"
import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { useAuthSubmit } from "@/components/auth/use-auth-submit"
import { OtpInput } from "@/components/auth/otp-input"
import { Button } from "@/components/ui/button"
import {
  EMAIL_OTP_LENGTH,
  PHONE_OTP_LENGTH,
  emptyOtpDigits,
  isOtpComplete,
  otpLengthForChannel,
  type OtpChannel,
} from "@/lib/auth/otp"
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

function LoginPageContent() {
  const {
    error,
    success,
    pending,
    clearMessages,
    submitEmailLogin,
    submitSendLoginOtp,
    submitVerifyLoginOtp,
    submitEmailRegister,
    submitSendRegisterOtp,
    submitVerifyRegisterOtp,
    submitCompletePhoneRegister,
    submitForgotEmail,
    submitForgotEmailReset,
    submitSendForgotOtp,
    submitVerifyForgotOtp,
    submitForgotMobileReset,
  } = useAuthSubmit()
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
  const otpChannel: OtpChannel = tab === "phone" ? "phone" : "email"
  const otpLength = otpLengthForChannel(otpChannel)
  const [otp, setOtp] = useState(() => emptyOtpDigits(otpLengthForChannel("phone")))
  const [otpSent, setOtpSent] = useState(false)
  const [registerOtpVerified, setRegisterOtpVerified] = useState(false)
  const [forgotEmailSent, setForgotEmailSent] = useState(false)
  const [forgotPhoneOtpVerified, setForgotPhoneOtpVerified] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)

  const resetFlow = () => {
    setOtpSent(false)
    setRegisterOtpVerified(false)
    setForgotEmailSent(false)
    setForgotPhoneOtpVerified(false)
    setOtp(emptyOtpDigits(otpLengthForChannel(tab === "phone" ? "phone" : "email")))
    setResendTimer(0)
    clearMessages()
  }

  useEffect(() => {
    setOtp((prev) => {
      if (prev.length === otpLength) return prev
      return emptyOtpDigits(otpLength)
    })
  }, [otpLength])

  const goBack = () => {
    clearMessages()
    if (registerOtpVerified) {
      setRegisterOtpVerified(false)
      setOtp(emptyOtpDigits(otpLength))
      return
    }
    if (forgotPhoneOtpVerified) {
      setForgotPhoneOtpVerified(false)
      setOtp(emptyOtpDigits(otpLength))
      return
    }
    if (otpSent) {
      setOtpSent(false)
      setOtp(emptyOtpDigits(otpLength))
      setResendTimer(0)
      return
    }
    if (forgotEmailSent) {
      setForgotEmailSent(false)
      setOtp(emptyOtpDigits(EMAIL_OTP_LENGTH))
      return
    }
    if (mode !== "login") {
      switchMode("login")
    }
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    resetFlow()
  }

  const switchTab = (next: Tab) => {
    setTab(next)
    resetFlow()
  }

  // Validation
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const phoneValid = phone.replace(/\D/g, "").length >= 9
  const passwordValid = password.length >= 8
  const confirmValid = confirmPassword === password && confirmPassword.length > 0
  const otpComplete = isOtpComplete(otp, otpLength)
  const otpCode = otp.join("")

  const showMethodTabs =
    !otpSent && !registerOtpVerified && !forgotPhoneOtpVerified && !forgotEmailSent

  const showFormBack =
    mode !== "login" ||
    otpSent ||
    registerOtpVerified ||
    forgotPhoneOtpVerified ||
    forgotEmailSent

  const backLabel = (() => {
    if (registerOtpVerified || forgotPhoneOtpVerified) return "Back to verification"
    if (otpSent) return tab === "phone" ? "Change number" : "Back"
    if (forgotEmailSent) return "Change email"
    if (mode === "register") return "Back to sign in"
    if (mode === "forgot") return "Back to sign in"
    return "Back"
  })()

  const canLogin =
    tab === "email"
      ? emailValid && passwordValid
      : otpSent
        ? otpComplete
        : phoneValid

  const canRegisterEmail =
    fullName.trim().length > 1 && emailValid && phoneValid && passwordValid && confirmValid && agreed

  const canRegisterPhoneSendOtp =
    phoneValid && emailValid && fullName.trim().length > 1 && agreed

  const canRegisterPhoneComplete =
    registerOtpVerified && passwordValid && confirmValid && emailValid && fullName.trim().length > 1

  const canForgotEmailSend = emailValid
  const canForgotEmailReset = forgotEmailSent && otpComplete && passwordValid && confirmValid
  const canForgotPhoneSend = phoneValid
  const canForgotPhoneReset = forgotPhoneOtpVerified && passwordValid && confirmValid

  useEffect(() => {
    if (resendTimer <= 0) return
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [resendTimer])

  const handleSendOtp = async () => {
    let sent = false
    if (mode === "login") {
      sent = await submitSendLoginOtp(phone)
    } else if (mode === "register") {
      sent = await submitSendRegisterOtp({ phone, email })
    } else {
      sent = await submitSendForgotOtp(phone)
    }
    if (sent) {
      setOtpSent(true)
      setResendTimer(60)
    }
  }

  const handleResendOtp = async () => {
    setOtp(emptyOtpDigits(otpLength))
    await handleSendOtp()
  }

  const finishPasswordReset = () => {
    setForgotEmailSent(false)
    setForgotPhoneOtpVerified(false)
    setOtpSent(false)
    setOtp(emptyOtpDigits(otpLengthForChannel(tab)))
    setPassword("")
    setConfirmPassword("")
    setResendTimer(0)
    setMode("login")
  }

  const handlePrimaryAction = async () => {
    if (mode === "login") {
      if (tab === "email") {
        submitEmailLogin(email, password)
        return
      }
      if (!otpSent) {
        await handleSendOtp()
        return
      }
      submitVerifyLoginOtp(otpCode)
      return
    }

    if (mode === "register") {
      if (tab === "email") {
        submitEmailRegister({ fullName, email, phone, password })
        return
      }
      if (!otpSent) {
        await handleSendOtp()
        return
      }
      if (!registerOtpVerified) {
        const ok = await submitVerifyRegisterOtp(otpCode)
        if (ok) setRegisterOtpVerified(true)
        return
      }
      submitCompletePhoneRegister({ fullName, email, password })
      return
    }

    if (tab === "email") {
      if (!forgotEmailSent) {
        const ok = await submitForgotEmail(email)
        if (ok) {
          clearMessages()
          setForgotEmailSent(true)
        }
        return
      }
      const resetOk = await submitForgotEmailReset({ otp: otpCode, password, confirmPassword })
      if (resetOk) finishPasswordReset()
      return
    }

    if (!otpSent) {
      await handleSendOtp()
      return
    }
    if (!forgotPhoneOtpVerified) {
      const ok = await submitVerifyForgotOtp(otpCode)
      if (ok) clearMessages()
      if (ok) setForgotPhoneOtpVerified(true)
      return
    }
    const resetOk = await submitForgotMobileReset({ password, confirmPassword })
    if (resetOk) finishPasswordReset()
  }

  const showPhoneOtpInput =
    tab === "phone" &&
    otpSent &&
    (mode === "login" ||
      (mode === "register" && !registerOtpVerified) ||
      (mode === "forgot" && !forgotPhoneOtpVerified))

  const showPhonePasswordStep =
    tab === "phone" &&
    ((mode === "register" && registerOtpVerified) || (mode === "forgot" && forgotPhoneOtpVerified))

  const primaryDisabled =
    pending ||
    (mode === "login"
      ? !canLogin
      : mode === "register"
        ? tab === "email"
          ? !canRegisterEmail
          : !otpSent
            ? !canRegisterPhoneSendOtp
            : !registerOtpVerified
              ? !otpComplete
              : !canRegisterPhoneComplete
        : tab === "email"
          ? forgotEmailSent
            ? !canForgotEmailReset
            : !canForgotEmailSend
          : !otpSent
            ? !canForgotPhoneSend
            : !forgotPhoneOtpVerified
              ? !otpComplete
              : !canForgotPhoneReset)

  const primaryLabel = (() => {
    if (pending) return "Please wait…"
    if (mode === "login") return tab === "phone" && !otpSent ? "Send OTP" : "Sign In"
    if (mode === "register") {
      if (tab === "email") return "Create Account"
      if (!otpSent) return "Send OTP"
      if (!registerOtpVerified) return "Verify OTP"
      return "Create Account"
    }
    if (tab === "email") return forgotEmailSent ? "Reset Password" : "Send Code"
    if (!otpSent) return "Send OTP"
    if (!forgotPhoneOtpVerified) return "Verify OTP"
    return "Reset Password"
  })()

  const title =
    mode === "login"
      ? "Welcome back"
      : mode === "register"
      ? "Create account"
      : "Reset password"

  const subtitle = (() => {
    if (mode === "login" && tab === "phone" && otpSent) {
      return `Enter the ${PHONE_OTP_LENGTH}-digit code sent to +966 ${phone}`
    }
    if (mode === "register" && registerOtpVerified) {
      return "Choose a password to finish creating your account"
    }
    if (mode === "register" && otpSent) {
      return `Enter the ${PHONE_OTP_LENGTH}-digit code we sent to your phone`
    }
    if (mode === "forgot" && forgotPhoneOtpVerified) {
      return "Choose your new password"
    }
    if (mode === "forgot" && tab === "phone" && otpSent) {
      return `Enter the ${PHONE_OTP_LENGTH}-digit code sent to +966 ${phone}`
    }
    if (mode === "forgot" && forgotEmailSent) {
      return `Enter the ${EMAIL_OTP_LENGTH}-digit code from your email and set a new password`
    }
    if (mode === "login") return "Sign in to your Abdulwahed account"
    if (mode === "register") return "Join thousands of happy shoppers"
    return "We'll help you recover access"
  })()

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

            {showFormBack ? (
              <button
                type="button"
                onClick={goBack}
                style={{ minHeight: 0 }}
                className="mb-4 flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
              </button>
            ) : null}

            {/* Title */}
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {/* Tabs — Email / Phone */}
            {showMethodTabs ? (
            <div className="mb-5 flex rounded-xl bg-secondary p-1 gap-1">
              <button
                onClick={() => switchTab("phone")}
                style={{ minHeight: 0 }}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                  tab === "phone" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Phone className="h-3.5 w-3.5" /> Phone
              </button>
              <button
                onClick={() => switchTab("email")}
                style={{ minHeight: 0 }}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                  tab === "email" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </button>
            </div>
            ) : null}

            <div className="space-y-4">

              {/* Full name (register only) */}
              {mode === "register" && !otpSent && !registerOtpVerified && (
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

              {/* Mobile (register email tab — legacy Signup requires phone) */}
              {tab === "email" && mode === "register" && !otpSent && !registerOtpVerified && (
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

              {/* Email on phone register (before OTP) */}
              {tab === "phone" && mode === "register" && !otpSent && (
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

              {/* Email input */}
              {tab === "email" && !(mode === "forgot" && forgotEmailSent) && (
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

              {/* OTP fields (phone — login / register / forgot) */}
              {showPhoneOtpInput && (
                <div>
                  <label className="mb-3 block text-xs font-semibold text-foreground text-center">
                    Enter {PHONE_OTP_LENGTH}-digit code
                  </label>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    length={PHONE_OTP_LENGTH}
                    disabled={pending}
                    autoFocus
                    idPrefix="phone-otp"
                  />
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

              {/* OTP (email forgot — code from email) */}
              {tab === "email" && mode === "forgot" && forgotEmailSent && (
                <div>
                  <label className="mb-3 block text-xs font-semibold text-foreground text-center">
                    Verification code
                  </label>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    length={EMAIL_OTP_LENGTH}
                    disabled={pending}
                    autoFocus
                    idPrefix="email-otp"
                  />
                  <p className="mt-2 text-xs text-muted-foreground text-center">
                    Code sent to <span className="font-semibold text-foreground">{email}</span>
                  </p>
                </div>
              )}

              {/* Password (login / register / reset) */}
              {((tab === "email" && mode !== "forgot") ||
                (tab === "email" && mode === "forgot" && forgotEmailSent) ||
                showPhonePasswordStep) && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground">Password</label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => switchMode("forgot")}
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
                      placeholder={
                        mode === "register" || mode === "forgot"
                          ? "Min 8 characters"
                          : "Enter your password"
                      }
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

              {/* Confirm password (register / reset) */}
              {((tab === "email" && (mode === "register" || (mode === "forgot" && forgotEmailSent))) ||
                (showPhonePasswordStep && mode === "forgot") ||
                (showPhonePasswordStep && mode === "register")) && (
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

              {/* Forgot password — email instructions */}
              {tab === "email" && mode === "forgot" && !forgotEmailSent && (
                <p className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 text-sm text-muted-foreground">
                  Enter your email and we will send a verification code to reset your password.
                </p>
              )}

              {/* Terms (register only) */}
              {mode === "register" && !otpSent && !registerOtpVerified && (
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

              {error ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              ) : null}

              {success ? (
                <p className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-xs text-green-700 dark:text-green-400">
                  {success}
                </p>
              ) : null}

              {/* Primary CTA */}
              <Button
                type="button"
                onClick={() => void handlePrimaryAction()}
                disabled={primaryDisabled}
                className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                {primaryLabel}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>

            </div>
          </div>

          {/* Switch mode links */}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button type="button" onClick={() => switchMode("register")} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
                  Create one
                </button>
              </>
            ) : mode === "register" ? (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => switchMode("login")} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
                  Sign in
                </button>
              </>
            ) : (
              <>
                Remembered your password?{" "}
                <button type="button" onClick={() => switchMode("login")} style={{ minHeight: 0 }} className="font-semibold text-primary hover:underline">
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
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginPageContent />
    </Suspense>
  )
}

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
