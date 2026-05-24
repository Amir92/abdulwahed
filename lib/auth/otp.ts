/** SMS / phone OTP from Magento (legacy storefront). */
export const PHONE_OTP_LENGTH = 4;

/** Email verification codes (reset password, etc.). */
export const EMAIL_OTP_LENGTH = 6;

export type OtpChannel = "phone" | "email";

export function otpLengthForChannel(channel: OtpChannel): number {
  return channel === "phone" ? PHONE_OTP_LENGTH : EMAIL_OTP_LENGTH;
}

export function emptyOtpDigits(length: number): string[] {
  return Array.from({ length }, () => "");
}

export function digitsFromOtpInput(value: string, length: number): string[] {
  const digits = value.replace(/\D/g, "").slice(0, length).split("");
  return emptyOtpDigits(length).map((_, i) => digits[i] ?? "");
}

export function isOtpComplete(digits: string[], length: number): boolean {
  return digits.length === length && digits.every((d) => d !== "");
}

/** @deprecated Use otpLengthForChannel — default phone length for backwards compat */
export const AUTH_OTP_LENGTH = PHONE_OTP_LENGTH;
