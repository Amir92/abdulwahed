"use server";

import { cookies } from "next/headers";

import { messageFromAuthApiResponse, parseAuthMutationMessage } from "@/lib/api/auth-mutation";
import {
  changeCustomerEmail,
  changeCustomerName,
  changeCustomerPassword,
  deleteCustomerAccount,
  getCustomerMe,
} from "@/lib/api/customer";
import { sendChangePhoneOtp, verifyChangePhoneOtp } from "@/lib/api/auth";
import { isValidSaudiMobileForAddress } from "@/lib/addresses/magento-address";
import { mapAccountProfileDetail, mapCustomerMeBody } from "@/lib/customer/account-mappers";
import {
  CHANGE_PHONE_PENDING_COOKIE,
  CUSTOMER_PROFILE_COOKIE,
  DEFAULT_SESSION_COOKIE_PATH,
  FORGOT_EMAIL_COOKIE,
  FORGOT_EMAIL_OTP_COOKIE,
  LOGIN_PHONE_COOKIE,
  MAGE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";
import { formatMobileForApi } from "@/lib/session/format-phone";
import { readCustomerProfile, type CustomerProfileCookie } from "@/lib/session/read-customer-profile";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export type AccountActionResult =
  | { ok: true; message?: string }
  | { ok: false; code: string; message?: string };

type Failure = Extract<AccountActionResult, { ok: false }>;

function failure(code: string, message: string): Failure {
  return { ok: false, code, message };
}

function rejectBody(res: { ok: boolean; body: unknown }, code: string, fallback: string): Failure | null {
  if (!res.ok) {
    return { ok: false, code, message: messageFromAuthApiResponse(res, fallback) };
  }
  if (res.body == null || res.body === "") {
    return null;
  }
  const parsed = parseAuthMutationMessage(res.body);
  if (!parsed.ok) {
    return { ok: false, code, message: parsed.message ?? fallback };
  }
  return null;
}

async function requireCustomerSession(): Promise<
  { ok: true; handshake: string; mage: string; customerId: string } | { ok: false; message: string }
> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const cookie = await readCustomerProfile();
  let customerId = cookie?.id != null ? String(cookie.id) : null;

  if (!customerId) {
    const me = await getCustomerMe(session.handshake, session.mage);
    if (me.ok) {
      customerId = mapCustomerMeBody(me.body)?.id ?? null;
    }
  }

  if (!customerId) {
    return { ok: false, message: "Could not resolve your account. Please sign in again." };
  }

  return { ok: true, handshake: session.handshake, mage: session.mage, customerId };
}

async function currentProfilePhone(handshake: string, mage: string): Promise<string> {
  const me = await getCustomerMe(handshake, mage);
  if (!me.ok) return "";
  return mapAccountProfileDetail(me.body)?.phone?.trim() ?? "";
}

async function mergeProfileCookie(updates: Partial<CustomerProfileCookie>): Promise<void> {
  const jar = await cookies();
  const prev = (await readCustomerProfile()) ?? {};
  const next: CustomerProfileCookie = {
    ...prev,
    ...updates,
    id: updates.id ?? prev.id,
  };
  jar.set(CUSTOMER_PROFILE_COOKIE, JSON.stringify(next), {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAGE_COOKIE_MAX_AGE_SECONDS,
  });
}

export async function changeCustomerNameAction(params: {
  firstName: string;
  lastName: string;
  currentPassword: string;
}): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  const firstName = params.firstName.trim();
  const lastName = params.lastName.trim();
  if (!firstName) {
    return failure("VALIDATION", "First name is required.");
  }

  const res = await changeCustomerName(s.handshake, s.mage, {
    customerId: s.customerId,
    currentPassword: params.currentPassword,
    firstName,
    lastName: lastName || ".",
  });
  const err = rejectBody(res, "CHANGE_NAME_FAILED", "Could not update your name.");
  if (err) return err;

  await mergeProfileCookie({ firstName, lastName });
  return { ok: true, message: "Name updated." };
}

export async function changeCustomerEmailAction(params: {
  newEmail: string;
  currentPassword: string;
}): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  const res = await changeCustomerEmail(s.handshake, s.mage, {
    customerId: s.customerId,
    newEmail: params.newEmail.trim(),
    currentPassword: params.currentPassword,
  });
  const err = rejectBody(res, "CHANGE_EMAIL_FAILED", "Could not update your email.");
  if (err) return err;

  await mergeProfileCookie({ email: params.newEmail.trim() });
  return { ok: true, message: "Email updated." };
}

export async function changeCustomerPasswordAction(params: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  if (params.newPassword !== params.confirmPassword) {
    return failure("PASSWORD_MISMATCH", "New passwords do not match.");
  }

  const res = await changeCustomerPassword(s.handshake, s.mage, {
    customerId: s.customerId,
    currentPassword: params.currentPassword,
    newPassword: params.newPassword,
    confirmPassword: params.confirmPassword,
  });
  const err = rejectBody(res, "CHANGE_PASSWORD_FAILED", "Could not update your password.");
  if (err) return err;

  return { ok: true, message: "Password updated." };
}

/** Step 1: SMS to **new** number (`otptype: "update"`). Stores pending `00966…` on cookie `awh_change_phone`. */
export async function sendChangePhoneOtpAction(newPhone: string): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  const trimmed = newPhone.trim();
  if (!isValidSaudiMobileForAddress(trimmed)) {
    return failure("VALIDATION", "Enter a valid Saudi mobile number (9 digits starting with 5).");
  }

  const newFormatted = formatMobileForApi(trimmed);
  const currentPhone = await currentProfilePhone(s.handshake, s.mage);
  const oldFormatted = currentPhone ? formatMobileForApi(currentPhone) : "";
  if (newFormatted === oldFormatted) {
    return failure("VALIDATION", "That number is already on your account.");
  }

  const res = await sendChangePhoneOtp(s.handshake, s.mage, newFormatted);
  const err = rejectBody(res, "PHONE_OTP_SEND_FAILED", "Could not send verification code.");
  if (err) return err;

  const jar = await cookies();
  jar.set(CHANGE_PHONE_PENDING_COOKIE, newFormatted, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });

  let message = "We sent a code to your new number.";
  if (res.body != null && res.body !== "") {
    const parsed = parseAuthMutationMessage(res.body);
    if (parsed.ok && parsed.message?.trim()) message = parsed.message.trim();
  }
  return { ok: true, message };
}

/** Step 2: Confirm OTP. Clears pending cookie on success. */
export async function verifyChangePhoneOtpAction(otp: string): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  const jar = await cookies();
  const pending = jar.get(CHANGE_PHONE_PENDING_COOKIE)?.value?.trim();
  if (!pending) {
    return failure("NO_PENDING_PHONE", "Request a code first, or start the change again.");
  }

  const code = otp.replace(/\D/g, "");
  if (!code) {
    return failure("VALIDATION", "Enter the verification code.");
  }

  const currentPhone = await currentProfilePhone(s.handshake, s.mage);
  const oldFormatted = currentPhone ? formatMobileForApi(currentPhone) : "";

  const res = await verifyChangePhoneOtp(s.handshake, s.mage, pending, code, oldFormatted);
  const err = rejectBody(res, "PHONE_OTP_VERIFY_FAILED", "Invalid or expired code. Try again.");
  if (err) return err;

  jar.delete(CHANGE_PHONE_PENDING_COOKIE);

  let message = "Your mobile number has been updated.";
  if (res.body != null && res.body !== "") {
    const parsed = parseAuthMutationMessage(res.body);
    if (parsed.ok && parsed.message?.trim()) message = parsed.message.trim();
  }
  return { ok: true, message };
}

export async function cancelChangePhoneOtpAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(CHANGE_PHONE_PENDING_COOKIE);
}

export async function deleteCustomerAccountAction(): Promise<AccountActionResult> {
  const s = await requireCustomerSession();
  if (!s.ok) return failure("NO_SESSION", s.message);

  const res = await deleteCustomerAccount(s.handshake, s.mage, s.customerId);
  const err = rejectBody(res, "DELETE_ACCOUNT_FAILED", "Could not delete your account.");
  if (err) return err;

  const jar = await cookies();
  jar.delete(STOREFRONT_SESSION_COOKIES.mage);
  jar.delete(CUSTOMER_PROFILE_COOKIE);
  jar.delete(LOGIN_PHONE_COOKIE);
  jar.delete(CHANGE_PHONE_PENDING_COOKIE);
  jar.delete(FORGOT_EMAIL_COOKIE);
  jar.delete(FORGOT_EMAIL_OTP_COOKIE);

  return { ok: true, message: "Account deleted." };
}
