# Change mobile number (logged-in customer) — OTP flow

This note explains **why** the API uses `otptype: "update"` and **where** it lives, so you can revisit later without re-reading the legacy app.

**Profile UI:** The change-mobile flow is **hidden by default**. Toggle **`PROFILE_ALLOW_PHONE_CHANGE`** in `lib/account/profile-editing-flags.ts` and see **[PROFILE_SELF_SERVICE.md](./PROFILE_SELF_SERVICE.md)**.

## Problem the backend solves

The storefront uses the **same two routes** for several SMS OTP flows:

- `POST /customer/login/otp/send`
- `POST /customer/login/otp/verify`

Examples:

| Flow | `otptype` (body) | When | `mage` header |
|------|------------------|------|----------------|
| Phone login | `"login"` | Guest / pre-session | Usually omitted |
| Change mobile (logged in) | `"update"` | Customer already has a session | **Required** |

The word **`update`** is not an HTTP method. It is a **Magento/legacy discriminator** so the server knows: *“after this OTP is verified, **update this customer’s phone** on the account tied to `mage`, not create a login token for a different flow.”*

So:

- **Why `update`?** So the backend doesn’t treat the request as login/register/forgot and runs the **profile phone change** branch instead.
- **Where?** In the **JSON body** of both `otp/send` and `otp/verify`, field **`otptype`**, value **`"update"`**.

## What the new app sends (parity with legacy)

References: `abdulwahed-nextjs/src/services/user/account.js` — `changePhonenumber`, `sendChangePhonenumberOTP`.

### Send SMS to the **new** number

- **Route:** `POST /customer/login/otp/send`
- **Headers:** `Authorization: Bearer <handshake>`, **`mage: Bearer <customer token>`**
- **Body (shape):** `mobilenumber` as **`00966` + 9 Saudi digits** (see `formatMobileForApi`), `otptype: "update"`, plus empty strings for `email`, `resendotp`, `oldmobile` (legacy send used empty `oldmobile`).

### Verify code and apply change

- **Route:** `POST /customer/login/otp/verify`
- **Headers:** same as send (`handshake` + `mage`)
- **Body:** `mobilenumber` (same formatted new number stored server-side during the flow), `otpcode`, **`otptype: "update"`**, **`oldmobile`** = current phone formatted the same way (`00966…`), or `""` if the account had no phone on file yet.

## New app wiring (`v0-awh-new`)

| Piece | Location |
|-------|----------|
| HTTP | `lib/api/auth.ts` — `sendChangePhoneOtp`, `verifyChangePhoneOtp` |
| Server actions | `app/actions/account.ts` — `sendChangePhoneOtpAction`, `verifyChangePhoneOtpAction`, `cancelChangePhoneOtpAction` |
| Pending new number | Cookie **`awh_change_phone`** (`CHANGE_PHONE_PENDING_COOKIE`) — stores the exact `00966…` string sent to `/otp/send`, short TTL (~10 min) |
| UI | `components/account/profile-page-client.tsx` — Change mobile → new number → **Send code** → **OTP** (length from `PHONE_OTP_LENGTH` in `lib/auth/otp.ts`) |

After a successful verify, the profile is refreshed (`router.refresh()` + `GET /customer/me` on the server).

## Gotchas

1. **Legacy dashboard modal bug:** `changePhonenumber.js` phase 2 called `changeUserEmail` instead of `sendChangePhonenumberOTP` — do **not** copy that; the intended verify call is the **OTP verify** payload with `otptype: "update"`.
2. **OTP length:** This store uses **4-digit** phone OTP for login (`PHONE_OTP_LENGTH`); change-phone uses the same unless the backend differs (test on staging).
3. **If verify always fails:** Confirm with backend whether `oldmobile` or `mobilenumber` formats must match a specific pattern, or whether `send` should pass non-empty `oldmobile`.
