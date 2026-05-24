# Profile self-service: email & mobile

Some account updates are **turned off in the UI** so customers are directed to support instead.

## Flags (source of truth)

File: **`lib/account/profile-editing-flags.ts`**

| Constant | Default | What it controls |
|----------|---------|------------------|
| `PROFILE_ALLOW_EMAIL_CHANGE` | `false` | **Change email** button + form on `/account/profile` |
| `PROFILE_ALLOW_PHONE_CHANGE` | `false` | **Change mobile** (OTP) flow on `/account/profile` |

Set either to **`true`** and redeploy to expose that flow again. Server endpoints (`POST /customer/changeEmail`, OTP `otptype: "update"`, etc.) are unchanged; only the profile page hides the entry points.

## Customer-facing copy (when disabled)

- **Email:** read-only field + note to contact customer service for email changes.
- **Mobile:** read-only field + note to contact customer service for mobile changes.

Adjust the strings in **`components/account/profile-page-client.tsx`** if you want a specific support URL or phone number.

## Related docs

- Mobile OTP technical detail: [ACCOUNT_PHONE_CHANGE_OTP.md](./ACCOUNT_PHONE_CHANGE_OTP.md)
