import { getStorefrontApiBaseUrl } from "@/lib/env/public";

type AuthApiResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: number; body: unknown };

async function parseAuthResponse(res: Response): Promise<AuthApiResult> {
  let body: unknown = null;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) return { ok: false, status: res.status, body };
  return { ok: true, status: res.status, body };
}

export async function loginByEmail(
  handshake: string,
  username: string,
  password: string
): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
    },
    body: JSON.stringify({ username, password }),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

export async function sendLoginOtp(handshake: string, mobilenumber: string): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/login/otp/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
    },
    body: JSON.stringify({
      mobilenumber,
      otptype: "login",
      email: "",
      resendotp: "",
      oldmobile: "",
    }),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

export async function verifyLoginOtp(
  handshake: string,
  mobilenumber: string,
  otpcode: string
): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/login/otp/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
    },
    body: JSON.stringify({
      mobilenumber,
      otpcode,
      otptype: "login",
      oldmobile: "",
    }),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

/** Logged-in customer: SMS OTP to **new** mobile. Reuses `/customer/login/otp/send` with `otptype: "update"` (legacy `changePhonenumber`). */
export async function sendChangePhoneOtp(
  handshake: string,
  mage: string,
  newMobileFormatted: string
): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/login/otp/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
      mage: `Bearer ${mage}`,
    },
    body: JSON.stringify({
      mobilenumber: newMobileFormatted,
      otptype: "update",
      email: "",
      resendotp: "",
      oldmobile: "",
    }),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

/** Completes phone change after SMS code. Legacy `sendChangePhonenumberOTP` → same verify path as login with `otptype: "update"`. */
export async function verifyChangePhoneOtp(
  handshake: string,
  mage: string,
  newMobileFormatted: string,
  otpcode: string,
  oldMobileFormatted: string
): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/login/otp/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
      mage: `Bearer ${mage}`,
    },
    body: JSON.stringify({
      mobilenumber: newMobileFormatted,
      otpcode,
      otptype: "update",
      oldmobile: oldMobileFormatted,
    }),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

export async function getCustomerMe(handshake: string, mage: string): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}/customer/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${handshake}`,
      mage: `Bearer ${mage}`,
    },
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

async function postWithHandshake(
  handshake: string,
  path: string,
  body: Record<string, unknown>
): Promise<AuthApiResult> {
  const base = getStorefrontApiBaseUrl();
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${handshake}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return parseAuthResponse(res);
}

export async function registerCustomer(
  handshake: string,
  params: {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    phone_number: string;
  }
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/register", {
    email: params.email,
    firstName: params.firstName,
    lastName: params.lastName,
    password: params.password,
    phone_number: params.phone_number,
    profile_picture: "unknown",
    dateOfBirth: "2001-01-01",
    gender: "1",
  });
}

export async function registerSendOtp(
  handshake: string,
  mobilenumber: string,
  email: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/register/otp/send", {
    mobilenumber,
    otptype: "register",
    email,
    resendotp: "",
    oldmobile: "",
  });
}

export async function registerVerifyOtp(
  handshake: string,
  mobilenumber: string,
  otpcode: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/register/otp/verify", {
    mobilenumber,
    otpcode,
    otptype: "register",
    oldmobile: "",
  });
}

export async function registerCreateAccount(
  handshake: string,
  params: {
    mobile: string;
    password: string;
    firstname: string;
    lastname: string;
    email: string;
  }
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/register/account/create", {
    mobile: params.mobile,
    password: params.password,
    firstname: params.firstname,
    lastname: params.lastname,
    email: params.email,
  });
}

export async function sendForgotPasswordEmail(
  handshake: string,
  email: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/emailResetToken", { email });
}

export async function sendForgotPasswordOtp(
  handshake: string,
  mobilenumber: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/forget/otp/send", {
    mobilenumber,
    otptype: "forgot",
    email: "",
    resendotp: "",
    oldmobile: "",
  });
}

export async function verifyForgotPasswordOtp(
  handshake: string,
  mobilenumber: string,
  otpcode: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/forget/otp/verify", {
    mobilenumber,
    otpcode,
    otptype: "forgot",
    oldmobile: "",
  });
}

export async function resetPasswordByEmail(
  handshake: string,
  params: {
    email: string;
    newPassword: string;
    confirmPassword: string;
    resetToken: string;
  }
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/forgetPassword", {
    email: params.email,
    newPassword: params.newPassword,
    confirmPassword: params.confirmPassword,
    resetToken: params.resetToken,
  });
}

export async function resetPasswordByMobile(
  handshake: string,
  mobilenumber: string,
  password: string
): Promise<AuthApiResult> {
  return postWithHandshake(handshake, "/customer/forget/resetpassword", {
    mobilenumber,
    password,
  });
}
