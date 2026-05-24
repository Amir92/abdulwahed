"use client";

import { useRouter } from "@/i18n/navigation";
import { useEffect, useState, useTransition } from "react";
import { Eye, EyeOff, Smartphone, Mail, Lock, AlertTriangle } from "lucide-react";

import {
  cancelChangePhoneOtpAction,
  changeCustomerEmailAction,
  changeCustomerNameAction,
  changeCustomerPasswordAction,
  sendChangePhoneOtpAction,
  verifyChangePhoneOtpAction,
} from "@/app/actions/account";
import { AccountSidebarNav } from "@/components/account/account-sidebar-nav";
import { OtpInput } from "@/components/auth/otp-input";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import { PHONE_OTP_LENGTH, emptyOtpDigits, isOtpComplete } from "@/lib/auth/otp";
import type { AccountProfileDetail } from "@/lib/customer/account-mappers";
import {
  PROFILE_ALLOW_EMAIL_CHANGE,
  PROFILE_ALLOW_PHONE_CHANGE,
} from "@/lib/account/profile-editing-flags";

function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Weak", color: "bg-red-500", width: "25%" };
  if (score === 2) return { label: "Fair", color: "bg-amber-500", width: "50%" };
  if (score === 3) return { label: "Good", color: "bg-blue-500", width: "75%" };
  return { label: "Strong", color: "bg-green-500", width: "100%" };
}

/** Matches `/login` success + error alert styling. */
function AlertSuccess({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-xs text-green-700 dark:text-green-400">
      {children}
    </p>
  );
}

function AlertError({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive flex items-start gap-1.5">
      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
      <span>{children}</span>
    </p>
  );
}

function AlertInfo({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 text-sm text-muted-foreground">{children}</p>;
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-bold text-foreground">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export type ProfilePageClientProps = {
  profile: AccountProfileDetail | null;
  loadError: string | null;
};

export function ProfilePageClient({ profile, loadError }: ProfilePageClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [namePassword, setNamePassword] = useState("");
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");
  const [nameInfo, setNameInfo] = useState("");

  const [emailEditing, setEmailEditing] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  const [phoneEditing, setPhoneEditing] = useState(false);
  const [phoneStep, setPhoneStep] = useState<"number" | "otp">("number");
  const [newPhone, setNewPhone] = useState("");
  const [phoneOtpDigits, setPhoneOtpDigits] = useState<string[]>(() => emptyOtpDigits(PHONE_OTP_LENGTH));
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState("");

  const pwStrength = getPasswordStrength(newPw);

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName);
      setLastName(profile.lastName === "." ? "" : profile.lastName);
      setNewEmail(profile.email);
    }
  }, [profile?.id, profile?.firstName, profile?.lastName, profile?.email]);

  if (loadError || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderV2 />
        <main className="mx-auto max-w-6xl px-4 py-16">
          <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {loadError ?? "Profile unavailable. Please sign in again."}
          </p>
        </main>
        <Footer />
        <BottomNav />
      </div>
    );
  }

  const displayFirst = firstName.trim() || profile.firstName;
  const displayLast = lastName.trim() || (profile.lastName === "." ? "" : profile.lastName);
  const headerLine = [displayFirst, displayLast].filter(Boolean).join(" ").trim() || profile.fullName;

  const initials = profile.fullName
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const saveName = () => {
    setNameError("");
    setNameSuccess("");
    setNameInfo("");
    const fn = firstName.trim();
    const ln = lastName.trim();
    const origFn = profile.firstName.trim();
    const origLn = profile.lastName === "." ? "" : profile.lastName.trim();

    if (fn === origFn && ln === origLn) {
      setNameInfo("You haven't changed your first or last name yet.");
      return;
    }
    if (!fn) {
      setNameError("First name is required.");
      return;
    }
    if (!namePassword) {
      setNameError("Enter your current password to save your name.");
      return;
    }

    startTransition(async () => {
      const r = await changeCustomerNameAction({
        firstName: fn,
        lastName: ln || ".",
        currentPassword: namePassword,
      });
      if (!r.ok) {
        setNameError(r.message ?? "We couldn't update your name. Please try again.");
        return;
      }
      setNamePassword("");
      setNameSuccess(r.message?.trim() || "Your name has been saved.");
      router.refresh();
    });
  };

  const saveEmail = () => {
    setEmailError("");
    setEmailSuccess("");
    const next = newEmail.trim().toLowerCase();
    const cur = profile.email.trim().toLowerCase();
    if (next === cur) {
      setEmailSuccess("That email is already on your account.");
      setEmailEditing(false);
      return;
    }
    if (!emailPassword) {
      setEmailError("Enter your current password to change your email.");
      return;
    }

    startTransition(async () => {
      const r = await changeCustomerEmailAction({
        newEmail: newEmail.trim(),
        currentPassword: emailPassword,
      });
      if (!r.ok) {
        setEmailError(r.message ?? "We couldn't update your email. Please try again.");
        return;
      }
      setEmailPassword("");
      setEmailEditing(false);
      setEmailSuccess(r.message?.trim() || "Your email has been updated.");
      router.refresh();
    });
  };

  const handleChangePassword = () => {
    setPwError("");
    setPwSuccess("");
    if (!currentPw) {
      setPwError("Please enter your current password.");
      return;
    }
    if (newPw.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwError("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const r = await changeCustomerPasswordAction({
        currentPassword: currentPw,
        newPassword: newPw,
        confirmPassword: confirmPw,
      });
      if (!r.ok) {
        setPwError(r.message ?? "We couldn't update your password. Please try again.");
        return;
      }
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
      setPwSuccess(r.message?.trim() || "Your password has been updated.");
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Profile &amp; settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Update your name, email, and password.</p>
        </div>

        <div className="flex gap-6 items-start">
          <AccountSidebarNav activeLabel="Profile & Settings" customer={profile} />

          <div className="flex-1 min-w-0 space-y-5">
            <SectionCard title="Personal information">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-20 w-20 rounded-full bg-brand-gradient flex items-center justify-center overflow-hidden flex-shrink-0">
                  <span className="text-2xl font-bold text-white">{initials}</span>
                </div>
                <div>
                  <p className="font-bold text-foreground">{headerLine}</p>
                  <p className="text-xs text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">First name</label>
                  <input
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setNameError("");
                      setNameSuccess("");
                      setNameInfo("");
                    }}
                    autoComplete="given-name"
                    style={{ minHeight: 0 }}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Last name</label>
                  <input
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setNameError("");
                      setNameSuccess("");
                      setNameInfo("");
                    }}
                    autoComplete="family-name"
                    style={{ minHeight: 0 }}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Current password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="password"
                      value={namePassword}
                      onChange={(e) => setNamePassword(e.target.value)}
                      placeholder="Required to save name changes"
                      autoComplete="current-password"
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    For your security, your account password is required to confirm this change.
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {nameSuccess ? <AlertSuccess>{nameSuccess}</AlertSuccess> : null}
                {nameInfo ? <AlertInfo>{nameInfo}</AlertInfo> : null}
                {nameError ? <AlertError>{nameError}</AlertError> : null}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => void saveName()}
                  className="h-10 px-6 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  Save name
                </Button>
              </div>
            </SectionCard>

            <SectionCard title="Email &amp; mobile">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-muted/40 text-muted-foreground cursor-default"
                    />
                  </div>
                  {PROFILE_ALLOW_EMAIL_CHANGE ? (
                    !emailEditing ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          style={{ minHeight: 0 }}
                          className="mt-2 h-9 rounded-xl text-sm font-semibold border-primary/30"
                          onClick={() => {
                            setEmailEditing(true);
                            setNewEmail(profile.email);
                            setEmailPassword("");
                            setEmailError("");
                            setEmailSuccess("");
                          }}
                        >
                          Change email
                        </Button>
                        {emailSuccess ? (
                          <div className="mt-2">
                            <AlertSuccess>{emailSuccess}</AlertSuccess>
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <div className="mt-3 space-y-3 rounded-xl border border-border bg-secondary/30 p-4">
                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1.5">New email</label>
                          <input
                            type="email"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            autoComplete="email"
                            style={{ minHeight: 0 }}
                            className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-card outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1.5">Current password</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                              type="password"
                              value={emailPassword}
                              onChange={(e) => setEmailPassword(e.target.value)}
                              autoComplete="current-password"
                              style={{ minHeight: 0 }}
                              className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-card outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          {emailSuccess ? <AlertSuccess>{emailSuccess}</AlertSuccess> : null}
                          {emailError ? <AlertError>{emailError}</AlertError> : null}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            disabled={pending}
                            onClick={() => void saveEmail()}
                            className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-bold"
                          >
                            Save email
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            style={{ minHeight: 0 }}
                            className="h-9 rounded-xl text-sm"
                            onClick={() => {
                              setEmailEditing(false);
                              setNewEmail(profile.email);
                              setEmailPassword("");
                              setEmailError("");
                              setEmailSuccess("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )
                  ) : (
                    <p className="text-[11px] text-muted-foreground mt-1.5">
                      To change your email, please contact customer service.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Mobile</label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <input
                      value={profile.phone || "—"}
                      readOnly
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-3 py-2.5 text-sm bg-muted/40 text-muted-foreground cursor-default"
                    />
                  </div>
                  {PROFILE_ALLOW_PHONE_CHANGE ? (
                    <>
                      {phoneSuccess && !phoneEditing ? (
                        <div className="mt-2">
                          <AlertSuccess>{phoneSuccess}</AlertSuccess>
                        </div>
                      ) : null}
                      {!phoneEditing ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            style={{ minHeight: 0 }}
                            className="mt-2 h-9 rounded-xl text-sm font-semibold border-primary/30"
                            onClick={() => {
                              setPhoneError("");
                              setPhoneSuccess("");
                              setNewPhone("");
                              setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                              setPhoneStep("number");
                              setPhoneEditing(true);
                            }}
                          >
                            Change mobile
                          </Button>
                          <p className="text-[11px] text-muted-foreground mt-1.5">
                            We will send a short code by SMS to your new number to confirm the change.
                          </p>
                        </>
                      ) : (
                    <div className="mt-3 space-y-3 rounded-xl border border-border bg-secondary/30 p-4">
                      {phoneStep === "number" ? (
                        <>
                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1.5">New mobile</label>
                            <input
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel-national"
                              placeholder="5X XXX XXXX (9 digits)"
                              value={newPhone}
                              onChange={(e) => setNewPhone(e.target.value)}
                              className="w-full rounded-xl border border-border px-3 py-2.5 text-sm bg-card outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                            />
                          </div>
                          <div className="space-y-2">
                            {phoneError ? <AlertError>{phoneError}</AlertError> : null}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              disabled={pending}
                              onClick={() => {
                                setPhoneError("");
                                setPhoneSuccess("");
                                startTransition(async () => {
                                  const r = await sendChangePhoneOtpAction(newPhone);
                                  if (!r.ok) {
                                    setPhoneError(r.message ?? "Could not send code.");
                                    return;
                                  }
                                  setPhoneSuccess(r.message ?? "");
                                  setPhoneStep("otp");
                                  setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                                });
                              }}
                              className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-bold"
                            >
                              Send code
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              style={{ minHeight: 0 }}
                              className="h-9 rounded-xl text-sm"
                              onClick={() => {
                                void cancelChangePhoneOtpAction();
                                setPhoneEditing(false);
                                setPhoneStep("number");
                                setNewPhone("");
                                setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                                setPhoneError("");
                                setPhoneSuccess("");
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">
                            Enter the {PHONE_OTP_LENGTH}-digit code sent to your new number.
                          </p>
                          {phoneSuccess ? <AlertInfo>{phoneSuccess}</AlertInfo> : null}
                          <OtpInput
                            value={phoneOtpDigits}
                            onChange={setPhoneOtpDigits}
                            length={PHONE_OTP_LENGTH}
                            idPrefix="phone-change"
                          />
                          <div className="space-y-2">
                            {phoneError ? <AlertError>{phoneError}</AlertError> : null}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              disabled={pending || !isOtpComplete(phoneOtpDigits, PHONE_OTP_LENGTH)}
                              onClick={() => {
                                setPhoneError("");
                                startTransition(async () => {
                                  const r = await verifyChangePhoneOtpAction(phoneOtpDigits.join(""));
                                  if (!r.ok) {
                                    setPhoneError(r.message ?? "Verification failed.");
                                    return;
                                  }
                                  setPhoneEditing(false);
                                  setPhoneStep("number");
                                  setNewPhone("");
                                  setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                                  setPhoneSuccess(r.message ?? "Your mobile number has been updated.");
                                  router.refresh();
                                });
                              }}
                              className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-bold"
                            >
                              Verify &amp; update
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              style={{ minHeight: 0 }}
                              className="h-9 rounded-xl text-sm"
                              disabled={pending}
                              onClick={() => {
                                setPhoneError("");
                                setPhoneSuccess("");
                                startTransition(async () => {
                                  const r = await sendChangePhoneOtpAction(newPhone);
                                  if (!r.ok) {
                                    setPhoneError(r.message ?? "Could not resend code.");
                                    return;
                                  }
                                  setPhoneSuccess(r.message ?? "Code sent again.");
                                  setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                                });
                              }}
                            >
                              Resend code
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              style={{ minHeight: 0 }}
                              className="h-9 rounded-xl text-sm"
                              onClick={() => {
                                setPhoneStep("number");
                                setPhoneOtpDigits(emptyOtpDigits(PHONE_OTP_LENGTH));
                                setPhoneError("");
                                setPhoneSuccess("");
                              }}
                            >
                              Back
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                    )}
                  </>
                  ) : (
                    <p className="text-[11px] text-muted-foreground mt-1.5">
                      To change your mobile number, please contact customer service.
                    </p>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Change password">
              <p className="text-xs text-muted-foreground mb-4">
                Set a new password for your account. You can update your name in Personal information above.
              </p>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Current password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      autoComplete="current-password"
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">New password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      autoComplete="new-password"
                      style={{ minHeight: 0 }}
                      className="w-full rounded-xl border border-border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      style={{ minHeight: 0 }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {newPw.length > 0 ? (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-muted-foreground">Password strength</span>
                        <span
                          className={`text-[11px] font-semibold ${
                            pwStrength.label === "Weak"
                              ? "text-red-500"
                              : pwStrength.label === "Fair"
                                ? "text-amber-500"
                                : pwStrength.label === "Good"
                                  ? "text-blue-500"
                                  : "text-green-600"
                          }`}
                        >
                          {pwStrength.label}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${pwStrength.color}`} style={{ width: pwStrength.width }} />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">Confirm new password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      autoComplete="new-password"
                      style={{ minHeight: 0 }}
                      className={`w-full rounded-xl border pl-9 pr-10 py-2.5 text-sm bg-secondary outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20 ${
                        confirmPw && confirmPw !== newPw ? "border-red-400" : "border-border"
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
                  {confirmPw && confirmPw !== newPw ? (
                    <p className="text-[11px] text-red-500 mt-1">Passwords do not match</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  {pwSuccess ? <AlertSuccess>{pwSuccess}</AlertSuccess> : null}
                  {pwError ? <AlertError>{pwError}</AlertError> : null}
                </div>

                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => void handleChangePassword()}
                  className="h-10 px-6 rounded-xl bg-brand-gradient text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <Lock className="h-4 w-4 mr-1.5" />
                  Update password
                </Button>
              </div>
            </SectionCard>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
