"use server";

import { cookies } from "next/headers";

import { localizedRedirect } from "@/lib/i18n/safe-navigation";

import {
  loginByEmail,
  registerCreateAccount,
  registerSendOtp,
  registerVerifyOtp,
  resetPasswordByEmail,
  resetPasswordByMobile,
  sendForgotPasswordEmail,
  sendForgotPasswordOtp,
  sendLoginOtp,
  verifyForgotPasswordOtp,
  verifyLoginOtp,
} from "@/lib/api/auth";
import {
  messageFromAuthApiResponse,
  parseAuthMutationMessage,
} from "@/lib/api/auth-mutation";
import { parseLoginResponse } from "@/lib/api/auth-parse";
import { splitFullName } from "@/lib/auth/split-full-name";
import { toUserAuthMessage } from "@/lib/auth/user-auth-messages";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";
import { completeLoginSession } from "@/lib/session/complete-login";
import {
  CUSTOMER_PROFILE_COOKIE,
  DEFAULT_SESSION_COOKIE_PATH,
  FORGOT_EMAIL_COOKIE,
  FORGOT_EMAIL_OTP_COOKIE,
  LOGIN_PHONE_COOKIE,
  STOREFRONT_SESSION_COOKIES,
} from "@/lib/session/constants";
import { formatMobileForApi } from "@/lib/session/format-phone";
import { extractStorefrontSuccessMessage } from "@/lib/api/storefront-error";
import { authRedirectSuccess, normalizePostLoginPath } from "@/lib/i18n/auth-navigation";

export type AuthActionResult =
  | { ok: true; redirectTo: string; message?: string }
  | { ok: false; code: string; message?: string; detail?: unknown };

export type AuthStepResult =
  | { ok: true; message?: string }
  | { ok: false; code: string; message?: string; detail?: unknown };

function safeRelativePath(path: string | undefined): string {
  return normalizePostLoginPath(path);
}

type AuthFailureResult = Extract<AuthStepResult, { ok: false }>;

function authApiFailure(
  res: { ok: boolean; body: unknown },
  code: string,
  fallback?: string
): AuthFailureResult {
  return {
    ok: false,
    code,
    message: messageFromAuthApiResponse(res, fallback),
    detail: res.body,
  };
}

/** Returns an error result when HTTP or Magento body indicates failure. */
function rejectAuthApiResponse(
  res: { ok: boolean; body: unknown },
  code: string,
  fallback?: string
): AuthFailureResult | null {
  if (!res.ok) return authApiFailure(res, code, fallback);
  const parsed = parseAuthMutationMessage(res.body);
  if (!parsed.ok) return authApiFailure(res, code, parsed.message ?? fallback);
  return null;
}

export async function loginWithEmailAction(
  email: string,
  password: string,
  returnUrl?: string
): Promise<AuthActionResult> {
  const session = await readStorefrontSession();
  if (!session.handshake) {
    return { ok: false, code: "NO_HANDSHAKE", message: "Session expired. Refresh and try again." };
  }

  const res = await loginByEmail(session.handshake, email.trim(), password);
  const loginFail = rejectAuthApiResponse(res, "LOGIN_FAILED", "Invalid email or password.");
  if (loginFail) return loginFail;

  const parsed = parseLoginResponse(res.body);
  if (!parsed) {
    return { ok: false, code: "LOGIN_INVALID_RESPONSE", detail: res.body };
  }

  await completeLoginSession(parsed);

  return authRedirectSuccess(returnUrl);
}

export async function sendLoginOtpAction(phone: string): Promise<
  | { ok: true }
  | { ok: false; code: string; message?: string; detail?: unknown }
> {
  const session = await readStorefrontSession();
  if (!session.handshake) {
    return { ok: false, code: "NO_HANDSHAKE", message: "Session expired. Refresh and try again." };
  }

  const mobilenumber = formatMobileForApi(phone);
  const res = await sendLoginOtp(session.handshake, mobilenumber);
  const otpFail = rejectAuthApiResponse(res, "OTP_SEND_FAILED", "Could not send OTP.");
  if (otpFail) return otpFail;

  const jar = await cookies();
  jar.set(LOGIN_PHONE_COOKIE, mobilenumber, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });

  return { ok: true };
}

export async function verifyLoginOtpAction(
  otp: string,
  returnUrl?: string
): Promise<AuthActionResult> {
  const session = await readStorefrontSession();
  const jar = await cookies();
  const mobilenumber = jar.get(LOGIN_PHONE_COOKIE)?.value;

  if (!session.handshake) {
    return { ok: false, code: "NO_HANDSHAKE", message: "Session expired. Refresh and try again." };
  }
  if (!mobilenumber) {
    return { ok: false, code: "NO_PHONE", message: "Request OTP first." };
  }

  const res = await verifyLoginOtp(session.handshake, mobilenumber, otp.trim());
  const verifyFail = rejectAuthApiResponse(res, "OTP_VERIFY_FAILED", "Invalid OTP.");
  if (verifyFail) return verifyFail;

  const parsed = parseLoginResponse(res.body);
  if (!parsed) {
    return { ok: false, code: "LOGIN_INVALID_RESPONSE", detail: res.body };
  }

  await completeLoginSession(parsed);
  jar.delete(LOGIN_PHONE_COOKIE);

  return authRedirectSuccess(returnUrl);
}

async function requireHandshake(): Promise<
  { ok: true; handshake: string } | { ok: false; code: string; message: string }
> {
  const session = await readStorefrontSession();
  if (!session.handshake) {
    return { ok: false, code: "NO_HANDSHAKE", message: "Session expired. Refresh and try again." };
  }
  return { ok: true, handshake: session.handshake };
}

export async function registerWithEmailAction(params: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const { firstName, lastName } = splitFullName(params.fullName);
  const mobile = formatMobileForApi(params.phone);

  const res = await registerCreateAccount(session.handshake, {
    mobile,
    password: params.password,
    firstname: firstName,
    lastname: lastName,
    email: params.email.trim(),
  });

  const registerFail = rejectAuthApiResponse(res, "REGISTER_FAILED", "Could not create account.");
  if (registerFail) return registerFail;

  const parsed = parseAuthMutationMessage(res.body);
  return { ok: true, message: parsed.message ?? "Account created. You can sign in now." };
}

export async function sendRegisterOtpAction(params: {
  phone: string;
  email: string;
}): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const mobilenumber = formatMobileForApi(params.phone);
  const res = await registerSendOtp(session.handshake, mobilenumber, params.email.trim());
  const otpFail = rejectAuthApiResponse(
    res,
    "REGISTER_OTP_SEND_FAILED",
    "Could not send verification code."
  );
  if (otpFail) return otpFail;

  const jar = await cookies();
  jar.set(LOGIN_PHONE_COOKIE, mobilenumber, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });

  return {
    ok: true,
    message: extractStorefrontSuccessMessage(res.body) ?? "OTP sent to your phone.",
  };
}

export async function verifyRegisterOtpAction(otp: string): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const jar = await cookies();
  const mobilenumber = jar.get(LOGIN_PHONE_COOKIE)?.value;
  if (!mobilenumber) {
    return { ok: false, code: "NO_PHONE", message: "Request OTP first." };
  }

  const res = await registerVerifyOtp(session.handshake, mobilenumber, otp.trim());
  const verifyFail = rejectAuthApiResponse(res, "REGISTER_OTP_VERIFY_FAILED", "Invalid OTP.");
  if (verifyFail) return verifyFail;

  const parsed = parseAuthMutationMessage(res.body);
  return { ok: true, message: parsed.message };
}

export async function completePhoneRegistrationAction(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const jar = await cookies();
  const mobilenumber = jar.get(LOGIN_PHONE_COOKIE)?.value;
  if (!mobilenumber) {
    return { ok: false, code: "NO_PHONE", message: "Verify your phone with OTP first." };
  }

  const { firstName, lastName } = splitFullName(params.fullName);
  const res = await registerCreateAccount(session.handshake, {
    mobile: mobilenumber,
    password: params.password,
    firstname: firstName,
    lastname: lastName,
    email: params.email.trim(),
  });

  const registerFail = rejectAuthApiResponse(res, "REGISTER_FAILED", "Could not create account.");
  if (registerFail) return registerFail;

  jar.delete(LOGIN_PHONE_COOKIE);
  const parsed = parseAuthMutationMessage(res.body);
  return { ok: true, message: parsed.message ?? "Account created. You can sign in now." };
}

export async function sendForgotPasswordEmailAction(email: string): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const res = await sendForgotPasswordEmail(session.handshake, email.trim());
  const forgotFail = rejectAuthApiResponse(
    res,
    "FORGOT_EMAIL_FAILED",
    "Could not send verification code."
  );
  if (forgotFail) return forgotFail;

  const jar = await cookies();
  jar.set(FORGOT_EMAIL_COOKIE, email.trim(), {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 30,
  });
  jar.delete(FORGOT_EMAIL_OTP_COOKIE);

  return {
    ok: true,
    message: toUserAuthMessage(
      extractStorefrontSuccessMessage(res.body),
      "If this email exists, we sent a verification code."
    ),
  };
}

export async function sendForgotPasswordOtpAction(phone: string): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const mobilenumber = formatMobileForApi(phone);
  const res = await sendForgotPasswordOtp(session.handshake, mobilenumber);
  const otpFail = rejectAuthApiResponse(res, "FORGOT_OTP_SEND_FAILED", "Could not send OTP.");
  if (otpFail) return otpFail;

  const jar = await cookies();
  jar.set(LOGIN_PHONE_COOKIE, mobilenumber, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });

  return {
    ok: true,
    message: toUserAuthMessage(
      extractStorefrontSuccessMessage(res.body),
      "We sent a 4-digit code to your phone."
    ),
  };
}

export async function verifyForgotPasswordOtpAction(otp: string): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const jar = await cookies();
  const mobilenumber = jar.get(LOGIN_PHONE_COOKIE)?.value;
  if (!mobilenumber) {
    return { ok: false, code: "NO_PHONE", message: "Request OTP first." };
  }

  const res = await verifyForgotPasswordOtp(session.handshake, mobilenumber, otp.trim());
  const verifyFail = rejectAuthApiResponse(res, "FORGOT_OTP_VERIFY_FAILED", "Invalid OTP.");
  if (verifyFail) return verifyFail;

  const parsed = parseAuthMutationMessage(res.body);
  return { ok: true, message: parsed.message };
}

export async function resetPasswordByEmailAction(params: {
  otp: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  const jar = await cookies();
  const email = jar.get(FORGOT_EMAIL_COOKIE)?.value;
  if (!email) {
    return { ok: false, code: "NO_EMAIL", message: "Start forgot password with your email first." };
  }

  const res = await resetPasswordByEmail(session.handshake, {
    email,
    newPassword: params.password,
    confirmPassword: params.confirmPassword,
    resetToken: params.otp.trim(),
  });

  const resetFail = rejectAuthApiResponse(res, "RESET_PASSWORD_FAILED", "Could not reset password.");
  if (resetFail) return resetFail;

  jar.delete(FORGOT_EMAIL_COOKIE);
  jar.delete(FORGOT_EMAIL_OTP_COOKIE);

  return {
    ok: true,
    message: toUserAuthMessage(
      parseAuthMutationMessage(res.body).message,
      "Password updated. You can sign in now."
    ),
  };
}

export async function resetPasswordByMobileAction(params: {
  password: string;
  confirmPassword: string;
}): Promise<AuthStepResult> {
  const session = await requireHandshake();
  if (!session.ok) return session;

  if (params.password !== params.confirmPassword) {
    return { ok: false, code: "PASSWORD_MISMATCH", message: "Passwords do not match." };
  }

  const jar = await cookies();
  const mobilenumber = jar.get(LOGIN_PHONE_COOKIE)?.value;
  if (!mobilenumber) {
    return { ok: false, code: "NO_PHONE", message: "Verify your phone with OTP first." };
  }

  const res = await resetPasswordByMobile(session.handshake, mobilenumber, params.password);
  const resetFail = rejectAuthApiResponse(res, "RESET_PASSWORD_FAILED", "Could not reset password.");
  if (resetFail) return resetFail;

  jar.delete(LOGIN_PHONE_COOKIE);

  return {
    ok: true,
    message: toUserAuthMessage(
      parseAuthMutationMessage(res.body).message,
      "Password updated. You can sign in now."
    ),
  };
}

export type LogoutActionResult = { ok: true; redirectTo: string } | { ok: false; message: string };

/** Clears session cookies; client navigates via `redirectTo` (locale-agnostic `/`). */
export async function logoutAction(): Promise<LogoutActionResult> {
  const jar = await cookies();
  jar.delete(STOREFRONT_SESSION_COOKIES.mage);
  jar.delete(CUSTOMER_PROFILE_COOKIE);
  jar.delete(LOGIN_PHONE_COOKIE);
  jar.delete(FORGOT_EMAIL_COOKIE);
  jar.delete(FORGOT_EMAIL_OTP_COOKIE);
  return { ok: true, redirectTo: "/" };
}

export async function loginWithEmailAndRedirect(
  email: string,
  password: string,
  returnUrl?: string
): Promise<void> {
  const result = await loginWithEmailAction(email, password, returnUrl);
  if (result.ok && result.redirectTo) {
    await localizedRedirect(result.redirectTo);
  }
  throw new Error(result.message ?? result.code);
}
