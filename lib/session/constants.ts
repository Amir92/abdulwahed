/**
 * Cookie names must stay aligned with legacy `abdulwahed-nextjs` so the same backend
 * headers (`Authorization`, `mage`, `quote`) continue to work during migration.
 */
export const STOREFRONT_SESSION_COOKIES = {
  handshake: "handshake",
  mage: "mage",
  quote: "quote",
} as const;

/** Legacy stores pending OTP phone as `phone_number`. */
export const LOGIN_PHONE_COOKIE = "phone_number";

/** Pending `00966…` mobile while customer completes change-phone OTP (value = API string sent to `/otp/send`). */
export const CHANGE_PHONE_PENDING_COOKIE = "awh_change_phone";

/** Forgot-password email flow (legacy cookie name). */
export const FORGOT_EMAIL_COOKIE = "email";

/** Email reset OTP token before `POST /customer/forgetPassword` (legacy cookie name). */
export const FORGOT_EMAIL_OTP_COOKIE = "otpEmail";

/** Minimal profile for UI (not a security boundary — `mage` is the session). */
export const CUSTOMER_PROFILE_COOKIE = "awh_customer";

export type StorefrontSessionCookie =
  (typeof STOREFRONT_SESSION_COOKIES)[keyof typeof STOREFRONT_SESSION_COOKIES];

/** Legacy login sets `mage` with 10 days maxAge (see `LoginEmail.js` / OTP login). */
export const MAGE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 10;

export const DEFAULT_SESSION_COOKIE_PATH = "/";

/** Guest / customer quote id — keep across sessions while browsing. */
export const QUOTE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

/** Optional: must match `{ store }` for handshake / JWT `storeName` when switching locales. */
export const STORE_LOCALE_COOKIE = "awh_store";

/** Magento order id while customer is on Tabby/Tamara hosted checkout (for cart restore on cancel). */
export const PENDING_GATEWAY_ORDER_COOKIE = "awh_pending_order";

/** Prevents duplicate `POST /cart/active` when return URLs are hit more than once. */
export const GATEWAY_RESTORED_ORDER_COOKIE = "awh_restored_order";
