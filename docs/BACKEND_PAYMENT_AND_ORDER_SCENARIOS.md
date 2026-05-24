# Backend: payment, orders & return URLs — scenario spec

**Audience:** Magento / API team  
**Storefront:** `v0-awh-new` (new) + `abdulwahed-nextjs` (legacy)  
**Status:** Frontend implements legacy behaviour; items marked **TODO** need backend work.

Related: [API_INTEGRATION_PLAN.md](./API_INTEGRATION_PLAN.md) §5.8–5.10

---

## 1. Session model (for all scenarios)

| Token | Header / cookie | Meaning |
|-------|-----------------|--------|
| `handshake` | `Authorization: Bearer …` | Store-scoped JWT (`POST /handshake`, body `{ store: "ar" \| "en" }`). **Not** a customer identity. |
| `mage` | Cookie + `mage: Bearer …` | Logged-in **customer** session (Magento). Required for checkout and viewing own orders. |
| `quote` | Cookie + `quote: Bearer …` | Active cart id (guest masked id or customer cart). |

---

## 2. Payfort card flow (current production behaviour)

### 2.1 Sequence (new + old storefront)

```text
Customer on checkout (logged in, mage + quote set)
    │
    ▼
POST /cart/createOrder
    paymentMethod: { method: "aps_fort_cc" }   (or aps_fort_vault for saved card)
    │
    ├─► Magento creates order ──► status typically Pending (unpaid)
    │
    ▼
GET /payfort/get-order-settings/{orderId}     (new card)
    OR
POST /payfort/vault-order                     (saved card, after createOrder)
    │
    ▼
Browser POST to Payfort hosted page (signed params + card fields)
    │
    ├─► SUCCESS ──► return_url (see §3) ──► order paid ──► status Processing (typical)
    │
    └─► FAIL / CANCEL ──► return_url with success=false ──► order stays Pending (today)
```

**Important:** `createOrder` runs **before** Payfort. Failed/cancelled payment does **not** roll back order creation today.

### 2.2 Order status in admin

| Customer action | Typical Magento status | Notes |
|-----------------|------------------------|--------|
| Clicked “Pay with card”, redirected to Payfort | **Pending** | Order already exists |
| Completed Payfort (OTP/card OK) | **Processing** (or paid equivalent) | After capture/webhook |
| Cancelled on Payfort / wrong OTP / closed tab | **Pending** | Unpaid order remains unless backend cleans up |

---

## 3. Payfort return URLs (observed + required)

Return URLs are set in **Magento/Payfort signed `return_url`**, not in the Next.js app.

### 3.1 Failure (verified on production legacy site)

**Example (Arabic reason = verification failed):**

```http
GET /checkout?success=false&order_id=279666&reason=فشل%20في%20التحقق
Host: www.abdulwahed.com
```

| Query param | Required | Example | Purpose |
|-------------|----------|---------|---------|
| `success` | Yes | `false` | Marks failed payment |
| `order_id` | Yes | `279666` | Magento order id (entity id) for cart restore |
| `reason` | Optional | URL-encoded message | Show to customer (e.g. OTP failed) |

**Legacy storefront:** Global layout runs on **any** page → `POST /cart/active` with `{ order_id }` → redirect `/cart` + toast.

**New storefront (`v0-awh-new`):** Same handling on:

- `/checkout?success=false&order_id=…&reason=…` (legacy path — **primary today**)
- `/success?success=false&order_id=…` (alternate path)

Flow: page redirects to **`GET /payment-return?order_id=…`** (Route Handler) → `POST /cart/active` → set `quote` cookie → redirect `/cart?payment=failed&reason=…`.

### 3.2 Success (typical)

**Legacy production example:**

```http
GET /success?success=true&order_id=279660
```

| Query param | Required | Purpose |
|-------------|----------|---------|
| `success` | Yes | `true` |
| `order_id` | Yes | Order to display on success page |

**New storefront:** Requires **`mage`** cookie; loads order via `GET /customer/orders/{orderId}` with `mage` header.

### 3.3 Cancel vs failure

Confirm with Payfort/Magento whether **Cancel** uses the same URL shape as **failure** (`success=false`) or a different path. Document actual URLs here when confirmed:

| Event | return_url path (TODO confirm) | Query params |
|-------|-------------------------------|--------------|
| Payment success | `/success` or TBD | `success=true`, `order_id` |
| Payment failed / OTP failed | `/checkout` (observed) | `success=false`, `order_id`, `reason?` |
| User cancelled | TODO | TODO |

### 3.4 New domain migration checklist

When moving off `www.abdulwahed.com`, update signed `return_url` to new host, e.g.:

- Success: `https://{NEW_HOST}/success?success=true&order_id={id}`
- Failure: `https://{NEW_HOST}/checkout?success=false&order_id={id}` (keep legacy shape) **or** standardise on `/success?success=false…`

---

## 4. Storefront actions per scenario

### 4.1 Payfort success

| Step | API | Frontend |
|------|-----|----------|
| 1 | (Payfort + Magento complete payment) | User lands on success URL |
| 2 | `GET /customer/orders/{orderId}` + `mage` | Render success page |
| 3 | — | Clear `quote` cookie |

### 4.2 Payfort failure / cancel (current)

| Step | API | Frontend |
|------|-----|----------|
| 1 | User lands on failure URL | Parse `order_id`, optional `reason` |
| 2 | `POST /cart/active` body `{ order_id }` | Restore cart → `cart_id` in response |
| 3 | — | Set `quote` cookie, redirect `/cart?payment=failed` |
| 4 | — | **Pending order remains in Magento** |

### 4.3 Cash on delivery (COD)

| Step | API | Frontend |
|------|-----|----------|
| 1 | `POST /cart/createOrder` method `cashondelivery` | Order complete, no gateway |
| 2 | — | Redirect `/success?success=true&order_id=…` |

### 4.4 Tabby / Tamara (not wired in new UI yet)

| Method | After createOrder | Redirect |
|--------|-------------------|----------|
| `tabby_installments` | `POST /tabby/checkout` | Tabby `web_url` |
| `tamara_pay_by_instalments_4` | `GET /tamara/get-order-settings/{orderId}` | Tamara `url` |

Env: `NEXT_PUBLIC_TABBY_SUCCESS`, `_CANCEL`, `_FAILURE` for Tabby return URLs.

---

## 5. Backend TODOs (requested by storefront team)

### 5.1 Security — order read API (high)

**Issue:** `GET /customer/orders/{orderId}` may return full order + PII with only `handshake`, no `mage`.

**Required:**

- Reject requests without valid `mage: Bearer <token>`.
- Ensure `orderId` belongs to that customer (`403` otherwise).

Until fixed, new app enforces login on `/success` but API must not rely on frontend-only protection.

---

### 5.2 Pending orders after failed Payfort (product decision)

**Problem:** `createOrder` before Payfort leaves **Pending** unpaid orders when customer cancels or OTP fails.

Pick **one** approach (or combine B + C):

| Option | Description | API work |
|--------|-------------|----------|
| **A. Payment-first** | No `createOrder` until Payfort succeeds; use quote-based Payfort if possible (`GET /cart/getPayfortSettingsByQuote/{quote}` — confirm viability) | New flow + webhooks |
| **B. Cancel on failure** | When `success=false`, cancel/delete pending order for `order_id` | New or document existing endpoint |
| **C. Batch cleanup** | Cron: cancel Pending card orders unpaid after N minutes | Magento cron |

**Suggested cancel-on-failure contract (if option B):**

```http
POST /customer/orders/{orderId}/cancel
Authorization: Bearer {handshake}
mage: Bearer {token}

# Or admin-only endpoint — specify which
```

Response: `{ success: true }` — idempotent if already cancelled.

Storefront will call after `POST /cart/active` on failure return (or instead of leaving orphan Pending).

---

### 5.3 `POST /cart/active` (cart restore)

**Used on:** Payfort failure return.

**Request:** `{ "order_id": "<entity_id>" }`  
**Headers:** `Authorization: Bearer {handshake}`  
**Response:** Must include restorable `cart_id` (legacy expects `data.cart_id` or equivalent).

Confirm behaviour when:

- Order already cancelled
- Order was paid (should not restore?)
- Customer not owner of order

---

### 5.4 Return URL & `reason` param

- Document all Payfort outcome URLs Magento generates.
- Keep `reason` as optional human-readable string (any language, URL-encoded).
- Ensure `order_id` in URL is **entity id** (matches `createOrder` response and `get-order-settings`).

---

### 5.5 Minimum order amount

Magento/store config may enforce minimum cart total (e.g. **50 SAR**). Returns `400` with message like `Minimum order amount is 50.00` — not a storefront bug.

---

## 6. API reference (payment-related)

| Method | Endpoint | When |
|--------|----------|------|
| POST | `/cart/createOrder` | All place-order flows |
| GET | `/payfort/get-order-settings/{orderId}` | After createOrder, new card |
| POST | `/payfort/vault-order` | After createOrder, saved card |
| GET | `/cart/getPayfortSettingsByQuote/{quote}` | Exists, unused in legacy checkout — confirm for payment-first |
| POST | `/cart/active` | Failed Payfort return |
| GET | `/customer/orders/{orderId}` | Success page |
| POST | `/tabby/checkout` | Tabby |
| GET | `/tamara/get-order-settings/{orderId}` | Tamara |

---

## 7. How QA can test (new app, localhost)

### 7.1 Failed payment (simulate legacy return)

No need to complete Payfort — open while logged in:

```http
http://localhost:3000/checkout?success=false&order_id=279666&reason=Verification%20failed
```

**Expected:**

1. Brief redirect processing
2. Land on `/cart?payment=failed&reason=…`
3. Amber banner: payment not completed
4. Cart lines restored if `POST /cart/active` succeeds
5. Pending order may still exist in admin

Alternate path:

```http
http://localhost:3000/success?success=false&order_id=279666&reason=Verification%20failed
```

Same outcome.

### 7.2 Success page

```http
http://localhost:3000/success?success=true&order_id=279660
```

**Expected:** Login required if no `mage`; then full order details.

### 7.3 End-to-end Payfort (staging)

1. Log in on localhost  
2. Checkout → Pay with card → Payfort  
3. Fail OTP or cancel  
4. Confirm which URL Payfort redirects to (must hit **new host** once `return_url` updated)  
5. Verify cart restored + message  

### 7.4 Compare with legacy

Your test on production:

`https://www.abdulwahed.com/checkout?success=false&order_id=279666&reason=…` → cart  

New app matches this when using the same query on `/checkout` (after login).

---

## 8. Decision log (fill when backend implements)

| Date | Decision | Owner |
|------|----------|-------|
| | Require `mage` on `GET /customer/orders/:id` | |
| | Pending order on failure: cancel API / cron / payment-first | |
| | New domain return_url base | |
| | Cancel URL same as failure URL? | |
