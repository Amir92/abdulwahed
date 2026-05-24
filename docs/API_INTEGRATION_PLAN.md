# API integration plan: `abdulwahed-nextjs` → `v0-awh-new`

This document maps how the **legacy storefront** talks to backends and third parties today, and how we will **wire the new App Router UI** while **v2 “page bundle” APIs** are built for key surfaces.

## 1. Goals and scope

| Goal | Detail |
|------|--------|
| **Unify commerce behavior** | Cart, checkout, auth, account, and non-merchandising flows should behave like production today. |
| **Defer “page JSON” refactors** | Homepage, category hub, PLP (faceted listing), PDP (product detail), and brand pages will eventually consume **new v2 endpoints**; until then we either keep **mock/static UI** or call **legacy paths** where acceptable. |
| **Minimize duplicate logic** | Prefer one typed HTTP layer (fetch or axios) + shared types/env, modeled after legacy `src/services/*` but implemented in TypeScript for the new app. |
| **Guest cart; no guest checkout** | **Add to cart while logged out** is allowed: use guest **`POST /cart/create`** and cart APIs with the **`quote`** header only (no `mage`). **Checkout and place order require a logged-in customer** (`mage`). On login (or at latest before checkout), run **`PUT /cart/mergeQuote/:quote`** (legacy `mergeMaskedCart` in `src/services/cart/index.js`) so the guest quote merges into the customer cart, then continue checkout with **`mage` + `quote`** as today. |

**Source of truth for legacy paths:** `abdulwahed-nextjs/src/services/**` and `abdulwahed-nextjs/src/utils/axios-config.js` (base URL `process.env.NEXT_PUBLIC_API_BASEURL`).

**Current new app state:** `v0-awh-new` is mostly static UI; the only notable outbound HTTP found in app code is **OpenStreetMap Nominatim** in `components/map-picker.tsx` (not the commerce API).

---

## 2. How the legacy app authenticates and calls the API

### 2.1 Base client

- **Client:** Axios instance in `abdulwahed-nextjs/src/utils/axios-config.js`
- **Base URL:** `NEXT_PUBLIC_API_BASEURL`
- **Default header:** `Content-Type: application/json`
- **Response shape:** Interceptor wraps successes as `{ data, error: null, status }` and normalizes errors (legacy pattern to preserve or reimplement consistently).

### 2.2 Session headers (critical for parity)

Most commerce calls require:

| Header / concern | Role |
|------------------|------|
| **`Authorization: Bearer <handshake>`** | Store-scoped JWT from **`POST /handshake`** with body `{ store: locale }`. Legacy stores it in a `handshake` cookie (`src/services/handshake/index.js`). |
| **`mage: Bearer <token>`** | Logged-in customer token (Magento session). |
| **`quote: Bearer <quoteId>`** | Active cart / quote id (guest mask vs customer). |
| **`admin: Bearer <NEXT_PUBLIC_ADMIN_TOKEN>`** | Used on a subset of admin-protected operations (fees, ERP voucher, some Payfort flows, store credit, etc.). |

**Implication for `v0-awh-new`:** App Router should obtain handshake (and optionally mage/quote) via **server actions**, **Route Handlers**, or **middleware** cookies—avoid exposing admin tokens to the browser.

### 2.3 Legacy BFF / Next API routes

The old app also exposes a small **Next.js `pages/api`** layer (e.g. `/api/aws/personalize`, `/api/checkout/applepay`, `/api/category/tree`). Plan whether to **port these Route Handlers** into `v0-awh-new/app/api/**` or **collapse** them if v2/backend absorbs the behavior.

---

## 3. Endpoint strategy by product area

### 3.1 Planned **v2** (new backend contracts) — *not ready yet*

Use this bucket for aggregated, page-specific payloads (fewer round-trips, normalized shapes for the new design system).

| Surface | Legacy building blocks (today) | v2 intent |
|---------|-------------------------------|-----------|
| **Homepage** | `GET /json/home`, `GET /json/header`, AWS Personalize recommenders, CMS blocks | Single (or few) home payloads + header/menu payload aligned to new layout. |
| **Category page** (hub / navigation) | `GET /mstore/category/tree`, `GET /json/categoryJsonById/:id`, `GET /customer/topCategoryAndBrand` | Tree + merchandising metadata + SEO in one contract. |
| **PLP** (listing + facets) | `GET /search/products/facets/category/:id`, `GET /search/products/category/:id`, `GET /filterable-attributes/category/:id` (note: one legacy variant omits leading `/`—treat as bug when porting) | Stable sort/filter/pagination schema, possibly server-driven facets. |
| **PDP** | `GET /search/product/:sku`, related products, FAQs, reviews, installments widgets | One PDP document + sidecar calls only if needed. |
| **Brand page** | Today often composed via search/category/customer endpoints depending on implementation | Explicit `brand` resource or `brandId` facet contract. |

**Integration rule:** In `v0-awh-new`, introduce **interfaces + adapters**:

- `LegacyPdpAdapter` (calls old paths)
- `V2PdpAdapter` (calls `/v2/...` when available)

Switch via env flag (e.g. `NEXT_PUBLIC_CATALOG_API_VERSION=v2`) per page or feature.

### 3.2 **Reuse legacy endpoints as-is** (non-page-bundle)

Everything below is already exercised in `abdulwahed-nextjs/src/services/**` and should move **verbatim** first (paths and headers), unless security review dictates server-side proxying.

**Auth & registration**

- `POST /customer/login`
- `POST /customer/login/otp/send`, `POST /customer/login/otp/verify`
- `POST /customer/register`, `POST /customer/register/otp/send`, `POST /customer/register/otp/verify`, `POST /customer/register/account/create`
- Password reset: `POST /customer/emailResetToken`, `POST /customer/forget/otp/send`, `POST /customer/forget/otp/verify`, `POST /customer/forgetPassword`, `POST /customer/forget/resetpassword`
- `POST /email/otp` (note legacy typo `Headers` vs `headers` in one function—fix when porting)

**Account & profile**

- `GET /customer/me`
- `POST /customer/changeEmail`, `POST /customer/changePassword`, `POST /customer/changeName`
- Phone update OTP flow (legacy uses paths **without** leading `/` in places—normalize to `/customer/...` in new client). **See** [ACCOUNT_PHONE_CHANGE_OTP.md](./ACCOUNT_PHONE_CHANGE_OTP.md); **UI toggle** [PROFILE_SELF_SERVICE.md](./PROFILE_SELF_SERVICE.md).
- `DELETE /customer/deleteCustomer/:id`

**Addresses & geo helpers**

- `GET/PUT/DELETE /customer/address`, `/customer/address/:id`
- `GET /customer/getCities`
- Checkout-related: `GET /regions/sa`

**Cart**

- `POST /cart/create`, `GET /cart/details/total`
- `POST /cart/add/items/v2`, `POST /cart/multi/items`
- `PUT cart/update/items/:itemId` (legacy missing leading slash—normalize)
- `DELETE cart/delete/items/:itemId`
- `PUT /cart/mergeQuote/:quoteId`
- `POST /cart/shippingaddress`, `POST /cart/createOrder`
- `GET /cart/clearCart/:quote/:isMask`, `POST /cart/active`
- Coupons: `PUT /customer/applyCoupon/:code`, `DELETE /customer/deleteCoupon`
- Fees: `POST /fees/setproductfees/:quote`, `POST /fees/removeproductfees/:quote`
- ERP vouchers: `POST /erp/validate-erp-voucher`, `POST /erp/apply-erp-voucher`
- Rajhi Mokafa: `POST /mokafa/get-otp`, `POST /mokafa/applypoint`
- Availability: `POST /mstore/available-to-checkout-region-v2`

**Checkout & payments**

- Shipping: `GET /mstore/available-shipping-methods/:regionId/:guestOrCustomer`
- Payments list: `GET /mstore/available-payment-methods/:checkQuote`
- Payfort: `GET /payfort/get-order-settings/:orderId`, `GET /cart/getPayfortSettingsByQuote/:quote`, `POST /payfort/vault-order`, `GET /payfort/trigger-invoice/:orderId`
- Tabby: `POST /tabby/checkout` (uses `NEXT_PUBLIC_TABBY_*` for merchant return URLs; public key header in legacy)
- Tamara: `GET /cart/tamaraBootstrap`, `GET /tamara/get-order-settings/:orderId`
- STC Pay: `POST /stc-pay/get-otp`, `POST /stc-pay/verify-otp`
- Apple Pay: `POST /mstore/applepay/validate` (+ legacy client also posts to **`/api/checkout/applepay`** on the Next host for session validation)
- Card BIN: `POST /mstore/card-pin`
- B2B: `GET /customer-company/me` (legacy `getCompanyData` omits HTTP method—default to `GET` when porting)
- Admin order tooling: `POST /amasty_customer_login/update-order`

**Orders & post-purchase**

- `GET /customer/orders` (searchCriteria query), `GET /customer/orders/:orderId`
- `POST /customer/returnRequest/:orderId` — **returns** entry in account UI is **off** by default; see [ACCOUNT_UI_FLAGS.md](./ACCOUNT_UI_FLAGS.md)
- `POST /customer/order-tracking-details` — **tracking** on logged-in order detail (`/account/orders/[id]`); handshake-only request body `{ increment_id, email }` (legacy `getOrderTrackingDetails`)
- `POST /customer/checkoutCoupon?orderId=...`
- `POST /customer/customer_survey_form`
- Reviews: `POST /product/reviews/add` and/or `POST /productReviews/add` (legacy defines both patterns in different modules—confirm canonical backend route during port)

**Product Q&A / notify / compare / newsletter / branches / CMS utilities**

- FAQs: `GET /faqs/getProductFaqs/:sku/1`, `POST /faqs/addFaq`, `POST /faqs/addFaqQuestion`, `POST /faqs/addFaqAnswer`
- Stock notify: `GET /mstore/notify-product/:userId/:entityId`
- Special price subscription: `POST /customer/special-price-subscription`
- Compare: `POST /product/product_comparable_attributes`
- Newsletter: `GET /mstore/newsletterSubscription/:email`
- Branches: `GET /mstore/store-locator`
- CMS page lookup: `GET /cms/search?...page_id...`
- Contact: `GET /contact/fields-data-:locale`, `POST /contact/sumbit-form` (spelling preserved for parity until backend fixes)
- Dynamic forms: `POST /customer/dynamic-forms`

**Store credit**

- `GET /sc`, `POST /sc/apply`

**Search (if not replaced by v2 PLP immediately)**

- `GET /facets/searchV2/:term?...`
- `GET /search/terms/save?q=...`

**Ratings / reviews aggregation**

- `POST /tfreview/ratings` (bulk ratings)
- External TestFreaks JSON in `product/reviews.js` (`https://js.testfreaks.com/...`) — treat as third-party integration, not Magento REST.

---

## 4. Third-party and parallel systems

These are **not** the Magento base URL but must appear in the same integration plan:

| System | Where referenced | Notes |
|--------|------------------|--------|
| **Algolia** | `NEXT_PUBLIC_ALGOLIA_IDX_*` env vars | May power search/autocomplete in legacy UI—confirm usage outside `services/` if still required. |
| **AWS Personalize** | `NEXT_PUBLIC_AWS_*` ARNs / endpoints + `/api/aws/personalize` | Legacy can call AWS from server route to hide keys. |
| **Google Maps** | `NEXT_PUBLIC_GOOGLE_MAPS_API_TOKEN` | Used in store pickup / maps flows in legacy components. |
| **Tabby / Tamara / Payfort / Apple Pay** | env URLs + service modules above | Return URLs and public keys are environment-specific. |
| **OpenStreetMap Nominatim** | `v0-awh-new` map picker | Respect usage policy; unrelated to storefront API. |

---

## 5. Suggested implementation shape in `v0-awh-new`

1. **Config:** `lib/env/public.ts` for `NEXT_PUBLIC_API_BASEURL` (extend later for image base URL, domain, payment redirect URLs — mirror legacy env naming).
2. **HTTP core:** `lib/http/client.ts` — small wrapper around `fetch` (or axios) that injects handshake/mage/quote from cookies or session.
3. **Domain modules:** Mirror legacy folders for traceability: `lib/api/auth.ts`, `lib/api/cart.ts`, `lib/api/checkout.ts`, etc.
4. **Server-first data loading:** Prefer **React Server Components** + `cache()` for read-heavy catalog; use **Route Handlers** for anything that must hide secrets (admin token, AWS keys).
5. **Feature flags:** `CATALOG_HOME_API=legacy|v2` (per surface) to roll out v2 without blocking checkout/auth work.

### 5.1 Session cookies & post-login merge (initial implementation)

| Piece | Location |
|-------|----------|
| Cookie **names** and `mage` max-age constant (legacy: 10 days) | `lib/session/constants.ts` — `handshake`, `mage`, `quote` (same strings as `abdulwahed-nextjs`); optional locale override cookie **`awh_store`** (`STORE_LOCALE_COOKIE`) for `{ store }` on handshake |
| **Handshake bootstrap** | Root **`middleware.ts`**: if `handshake` cookie is missing/expired/wrong store, **`POST /handshake`** then **`Set-Cookie`** + **307 redirect to the same URL** so Server Components on the *next* request can read `cookies().get('handshake')` (middleware-set cookies are not visible in the same request’s RSC) |
| JWT payload read (`exp`, `storeName`) | `lib/jwt/decode-payload.ts` (no signature verify — parity with legacy `decodeJwt` usage) |
| Handshake response parsing (`token` vs nested `data.token`) | `lib/api/handshake-response.ts` |
| Read-only smoke **`GET /json/header`** | `lib/api/header-json.ts` (`server-only`); dev check page **`/dev/storefront-smoke`** (404 in production) |
| Masked guest **quote** detection (`IsMaskCart` parity) | `lib/session/masked-quote.ts` |
| Storefront **merge + create cart** HTTP calls | `lib/api/cart-session.ts` (`server-only`) |
| **Server action** to run after login | `mergeGuestCartAfterLogin({ customerId, storeId })` in `app/actions/merge-guest-cart-after-login.ts` |

**Env:** See **`docs/ENV.md`**. Critical: `NEXT_PUBLIC_API_BASEURL` must be the legacy value including the path prefix, e.g. **`https://api.awahed.com/api/v1`** (not `https://api.awahed.com` alone — that returns **404** on `/handshake`). Optional **`NEXT_PUBLIC_STORE_LOCALE`** (default `ar`) when no `awh_store` cookie.

**Flow:** After the client sets the **`mage`** cookie from the login response, call `mergeGuestCartAfterLogin` once. It reads `handshake` / `mage` / `quote` from `next/headers` cookies; if `quote` is a **masked** guest id it runs `PUT /cart/mergeQuote/:quote`, then `POST /cart/create` with `mage` (same as legacy `loginCartHandler`) and writes the new **`quote`** cookie. If there is no quote or the quote is already numeric (customer cart), it no-ops.

**Still to decide:** `HttpOnly` / `Secure` policy for `mage` vs legacy client-set cookies; server action already sets `quote` with `sameSite: 'lax'` and `secure` in production.

**Note:** Next.js 16 may log that the **`middleware` file convention is deprecated** in favor of **proxy** — revisit when upgrading docs; current `middleware.ts` remains the supported pattern in many setups until you migrate.

### 5.2 Guest cart (logged out, no guest checkout)

| Piece | Location |
|-------|----------|
| Cart HTTP (`create`, `add`, `get`) | `lib/api/cart.ts`, `lib/api/cart-headers.ts`, `lib/api/cart-parse.ts` |
| Server actions | `addToCartAction`, `getCartAction`, `createGuestCartAction` in `app/actions/cart.ts` |
| UI hook | `components/cart/add-to-cart-button.tsx` |
| Dev test page | `/dev/cart-smoke` |

**Flow:** `handshake` only → `POST /cart/create` → set **`quote`** cookie → `POST /cart/add/items/v2` with `quote: Bearer …` → `GET /cart/details/total`. No `mage` until login; checkout still requires login + merge (`mergeGuestCartAfterLogin`).

### 5.3 Auth + checkout guard (initial implementation)

| Piece | Location |
|-------|----------|
| Login APIs | `lib/api/auth.ts` — email + OTP send/verify |
| Parse login body (`token`, `user`) | `lib/api/auth-parse.ts` |
| Set `mage`, profile cookie, merge cart | `lib/session/complete-login.ts` + `app/actions/auth.ts` |
| Login UI wired | `/login` — email sign-in + phone OTP (register/forgot still mock) |
| Checkout requires login | `middleware.ts` redirects `/checkout` → `/login?returnUrl=…` if no `mage` |

**Test:** Add item as guest on `/dev/cart-smoke` → sign in on `/login` → confirm `mage` + merged `quote` cookies → open `/checkout` (should load, not redirect).

### 5.4 Live cart page (`/cart`)

| Piece | Location |
|-------|----------|
| Map API cart → UI model | `lib/cart/map-cart-response.ts`, `lib/cart/types.ts`, `lib/cart/prices.ts` |
| Update qty / remove line | `updateCartItemAction`, `removeCartItemAction` |
| Design wired to API | `app/cart/page.tsx` (server fetch) + `components/cart/cart-page-client.tsx` |

Coupons and “You may also like” on `/cart` remain **mock UI** until coupon APIs are integrated.

### 5.5 PDP add to cart (design page)

| Piece | Location |
|-------|----------|
| Shared hook | `components/cart/use-add-to-cart.ts` |
| Buy box + sticky bars | `components/pdp/buy-box.tsx`, `sticky-cart-bar.tsx`, `mobile-cart-bar.tsx` |
| Demo SKU (until v2 PDP) | `app/product/canon-rf-24-70mm/page.tsx` — `PDP_DEMO_SKU` (`5002699`) |

**Test:** Open `/product/canon-rf-24-70mm` → Add to cart → `/cart` shows line item.

### 5.6 Checkout bootstrap (logged-in)

| Piece | Location |
|-------|----------|
| Checkout APIs | `lib/api/checkout.ts` — regions, addresses, payment methods |
| Mappers | `lib/checkout/map-checkout-data.ts` |
| Server bootstrap | `getCheckoutBootstrapAction` in `app/actions/checkout.ts` |
| UI | `app/checkout/page.tsx` (server) + `components/checkout/checkout-page-client.tsx` |

**Flow:** Middleware + `requireCustomerSession` ensure `mage` → load cart, regions, saved addresses, available payments → render checkout with **real cart + addresses**; shipping methods, place order, and card capture remain **mock/next step**.

Empty cart redirects to `/cart`.

### 5.7 Shipping + place order (checkout step 2–3)

| Piece | Location |
|-------|----------|
| Shipping methods API | `GET /mstore/available-shipping-methods/:regionId/:checkQuote` in `lib/api/checkout.ts` |
| Set shipping on quote | `POST /cart/shippingaddress` — `lib/checkout/shipping-address-payload.ts` |
| Place order | `POST /cart/createOrder` — `placeOrderAction` |
| UI | `components/checkout/checkout-shipping-section.tsx` + payment section in `checkout-page-client.tsx` |

**Flow:** Select saved address (needs `region_id` from API) → load shipping methods → select method → `setShippingAddress` refreshes cart totals + payment methods → choose payment → **Place order** calls `createOrder` with customer email from `awh_customer` cookie.

Store pickup (`amstorepickup_amstorepickup`) is listed but not fully wired in the new UI yet.

### 5.8 Payfort card payment + `/success`

| Piece | Location |
|-------|----------|
| New card | `startPayfortNewCardAction` → `createOrder` (`aps_fort_cc`) → `GET /payfort/get-order-settings/{orderId}` → auto-POST to Payfort |
| Saved card | `startPayfortVaultAction` → `createOrder` (`aps_fort_vault`) → `POST /payfort/vault-order` → auto-POST to Payfort |
| UI | `components/checkout/checkout-payfort-payment.tsx` |
| Success page | `app/success/page.tsx` — legacy URL `/success?success=true&order_id={id}` |
| Failed return | `/checkout?success=false&order_id=…` **(legacy)** or `/success?success=false…` → `POST /cart/active` → `/cart?payment=failed` |

**Payfort timing (important):** The storefront calls **`POST /cart/createOrder` before** the customer pays on Payfort. That means:

1. Magento creates an order when the user clicks **Pay with card** (not when Payfort finishes).
2. **Unpaid / abandoned Payfort** (user closes page, clicks cancel, wrong OTP) → order often stays **`Pending`** in admin.
3. **Successful Payfort** → backend captures payment → order moves to **`Processing`** (or equivalent paid state).

This is **legacy behaviour** (same in `abdulwahed-nextjs` `AddNewCard.js`), not a new-app bug. Changing it requires a **backend/product decision** (e.g. authorize-only quote, cancel pending order on failed return, or create order only after payment).

**Return URLs** are set in Magento/Payfort signed params (`return_url`), not in the Next app. Confirm with backend what query string is sent on success vs cancel vs failure (legacy layout expects `?success=false&order_id=` for failure recovery).

### 5.9 Success page access control (frontend + backend TODO)

| Layer | Behaviour |
|-------|-----------|
| **Frontend (now)** | `/success` with `success=true` requires **`mage`** (logged-in customer). Middleware + `app/success/page.tsx` redirect to `/login?returnUrl=…` if missing. Order fetch uses **`mage` + `handshake`**. |
| **Backend (TODO — fix later)** | `GET /customer/orders/:orderId` must **require** `mage: Bearer <token>` and verify the order belongs to that customer. Today handshake-only access can return full PII — **do not rely on frontend-only protection in production.** |

Cookie roles (for backend/frontend alignment):

| Cookie / header | Meaning |
|-----------------|--------|
| `handshake` | Store-scoped API JWT (`POST /handshake`) — not a customer identity |
| `mage` | Logged-in **customer** session (`mage: Bearer …` on API calls) |
| `quote` | Active cart id |

### 5.10 Payment failure / cancel (customer experience)

| Scenario | What happens | New app handling |
|----------|----------------|------------------|
| Payfort **success** | Paid order, status → Processing (typical) | User lands on `/success?success=true&order_id=…` (requires login) |
| Payfort **failure** (`success=false` in return URL) | Unpaid pending order may remain in admin | `handleFailedPaymentReturnAction` → `POST /cart/active` → restore `quote` cookie → `/cart?payment=failed` |
| Payfort **cancel** (user backs out) | Order may already exist as **Pending** (createOrder ran earlier) | Same as failure **if** return URL includes `success=false`; otherwise user may land on old site URL — align `return_url` with new domain |
| **COD** | Order placed immediately | Redirect to `/success?success=true&order_id=…` |

**Backend scenario spec (all payment/order cases + QA):** see **[BACKEND_PAYMENT_AND_ORDER_SCENARIOS.md](./BACKEND_PAYMENT_AND_ORDER_SCENARIOS.md)**.

### 5.11 Account “Payment Methods” page (`/account/payment`)

| Piece | Location |
|-------|----------|
| Server loader | `lib/account/load-account-payment-page-data.ts` |
| UI | `app/account/payment/page.tsx`, `components/account/payment-page-client.tsx` |

**Status (2026-05):** Listing saved cards via `GET /mstore/available-payment-methods` from the account layout was **disabled** (`ACCOUNT_PAYMENT_SAVED_CARDS_DISABLED` in the loader). In production the same logged-in customer still sees saved cards on **checkout**, but vault rows were not reliably mapped or returned for the server session used on `/account/payment`. **Re-enable** after one of: side-by-side JSON compare (checkout bootstrap vs account RSC request), backend fix, or a dedicated “customer payment tokens” endpoint. Checkout Payfort flows are unaffected.

---


## 6. Migration checklist (engineering)

- [ ] **UX/API parity:** Logged-out **add to cart** works with guest `quote`; **checkout routes** require auth; after login call **`PUT /cart/mergeQuote/:quote`** before shipping/payment; never **`createOrder`** without `mage`.
- [ ] Inventory **all** direct `fetch`/`axios` usages outside `services/` in legacy (Algolia, GTM, analytics, one-off pages).
- [x] **Handshake** — root `middleware.ts` refreshes `POST /handshake` + `handshake` cookie; optional dev smoke: `/dev/storefront-smoke`.
- [ ] Normalize **URL typos** (`sumbit`, missing `/` prefixes) against actual backend routes before production.
- [ ] Confirm **canonical review endpoints** (`/product/reviews/add` vs `/productReviews/add`).
- [ ] Port or replace **`pages/api`** proxies in App Router (`app/api`).
- [ ] Add **contract tests** or mocked fixtures for v2 adapters as endpoints appear.
- [ ] **Backend security:** `GET /customer/orders/:id` requires `mage` and order ownership (see §5.9).
- [ ] **Payfort return URLs** on new domain; confirm cancel/failure query params with Magento.

---

## 7. Living document

When v2 paths are published, append them here in **§3.1** with example request/response schemas and link to OpenAPI or the backend ticket. Until then, treat **§3.2** as the default integration backlog for `v0-awh-new`.
