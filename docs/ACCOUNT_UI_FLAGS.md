# Account UI flags

## Returns & refunds (`ACCOUNT_UI_SHOW_RETURNS`)

File: **`lib/account/account-ui-flags.ts`** (default **`false`**).

When **`false`**:

- **Returns & Refunds** is omitted from account sidebars (dashboard, orders list, wishlist).
- The **Return / Refund** button on delivered orders in the list is hidden.
- **`/account/returns`** always **redirects to `/account`**. The previous mock returns page was removed; recover it from git history if you set the flag to **`true`** and need a real UI.

## Profile self-service (email / mobile)

See **[PROFILE_SELF_SERVICE.md](./PROFILE_SELF_SERVICE.md)** — `profile-editing-flags.ts`.

## Order tracking

Logged-in **order detail** (`/account/orders/[id]`) loads carrier tracking via **`POST /customer/order-tracking-details`** (handshake + `increment_id` + `email`), same as legacy **`/track-order`**. Mapping: **`lib/orders/map-order-tracking.ts`**.
