/**
 * Profile self-service toggles (`/account/profile`).
 *
 * When `false`, the UI hides the flow but server actions remain (support / future use).
 * **How to re-enable:** set to `true` and deploy. See `docs/PROFILE_SELF_SERVICE.md`.
 */
export const PROFILE_ALLOW_EMAIL_CHANGE = false;

/** SMS OTP mobile change — wiring in `docs/ACCOUNT_PHONE_CHANGE_OTP.md`. */
export const PROFILE_ALLOW_PHONE_CHANGE = false;
