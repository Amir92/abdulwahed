# PDP test API ↔ UI component mapping

This document compares the **demo PDP** (`/product/canon-rf-24-70mm`, static data) with the **test PDP** (`/[locale]/product/[slug]`, `GET {PDP_TEST_API_BASE}/api/product?slug=…`, header `Accept-Language: en|ar`).

**Goal:** list every on-page block, what the Next app reads from the JSON today, and what is still **missing or only partially modeled** so you can adjust the backend contract with confidence.

**Reference slug (sample):** `canon-rf-24-70mm-9005522484`  
**Mappers / fetch:** `lib/pdp/test-product-api.ts`, view builders: `lib/pdp/api-pdp-view.ts`  
**Env:** `docs/ENV.md` (`PDP_TEST_API_BASE`, default `http://127.0.0.1:4000`)

### API-only dynamic route (contrast with static demo)

The route **`/[locale]/product/[slug]`** uses **`ApiProductDetails`**, **`ApiBuyBox`**, and **`ProductGallery` with `mode="api"`**. Blocks **omit** demo fallbacks: if the JSON has no data for a section, that section **is not rendered** (compare with **`/[locale]/product/canon-rf-24-70mm`**, which always shows the full marketing PDP).

---

## Legend

| Status | Meaning |
|--------|--------|
| **Wired** | Test PDP passes API-mapped props into the component (or the component reads API-backed data only on this route). |
| **Partial** | Some UI still hard-coded, or API shape does not cover everything the component shows on the demo page. |
| **Static** | Same demo/mock content as `canon-rf-24-70mm`; not read from the product JSON on the test route. |
| **Missing (API)** | Field exists in UI expectations but is empty / `null` / `[]` in the sample payload — backend should populate. |
| **Missing (UI)** | API returns data but the Next PDP does not yet map it into a component. |

---

## Zone 1 — Above the fold

| UI block | File | Status | API path(s) | Notes / backend actions |
|----------|------|--------|-------------|-------------------------|
| Header | `components/header-v2` | Static | — | Global chrome; not product JSON. |
| Section nav | `components/pdp/section-nav` | Static | — | Anchor links; not tied to API. |
| Breadcrumbs | `components/pdp/breadcrumbs` | Partial | `name`, optional `categories` | Labels use `product.name` for current item; middle crumbs still `#`. `homeHref` uses locale (`/en`, `/ar`). **`categories` is `[]` in sample** — populate `name` + `slug` (or URL) for real trails. |
| Product gallery | `components/pdp/product-gallery` | **Wired** | `images`, `gallery.items[].image` | Main images = **deduped** `images[]` + resolved `gallery.items[].image` URLs (relative `/uploads/…` resolved with API origin). Sample has **`images: []`**; gallery works. **`gallery.items` with `image: null`** are skipped — fix bad media rows or omit entries. |
| Product details (middle column) | `components/pdp/product-details` | Partial | `name`, `sku`, `slug` | **Wired:** `headline` ← `name`, `skuNote` ← SKU + slug. Rating, offers, trust badges, key feature bullets, spec mini-table, countdown, coupons remain **demo**. |
| Buy box | `components/pdp/buy-box` | Partial | `price`, `sku` | **Wired:** `sku` for add-to-cart; **price card** when `price` present (`amount`, `original_amount`, `currency`, `tax_label`, `discount_*`). Tabby/Tamara lines **derive** from `amount/4` and `amount/3` when `price` set. Delivery, stock, social proof, payment logos, warranty copy still **static**. API has **`offers[]`** — not mapped to “Available Offers” UI (still demo list). |

---

## Zone 2 — Cross-sell

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Frequently bought together | `components/pdp/frequently-bought` | Static | `bundle` | Sample **`bundle.items` empty** — populate bundle SKUs, prices, images for FBT. |
| Complete your kit | `components/pdp/complete-your-kit` | Static | — | No kit block in sample JSON; define contract if kits are separate from `bundle`. |

---

## Zone 3 — Educate (copy + specs + compatibility + box)

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Description | `components/pdp/description-section` | **Wired** (fallback) | `description`, `key_features.items` | Sample **`description: null`** — UI falls back to markdown built from **`key_features`**. Prefer long **`description`** (HTML or markdown) for parity with demo. **`blocks: []`** unused — define block types if CMS uses structured content. |
| Specifications | `components/pdp/specifications-section` | **Wired** | `specifications.items[]` | Uses `attribute` + `value`. `specifications.title` in API is `null` — optional section title on backend. |
| Compatibility | `components/pdp/compatibility-section` | **Wired** | `compatibility.groups[].title`, `groups[].items[].name` | Rows with **`name: null`** are dropped (can hide models). **`compatibility.subtitle` / CTA** not shown in this component — extend UI or fold into copy. |
| What’s in the box | `components/pdp/whats-in-box` | **Wired** | `package_contents.title`, `subtitle`, `items[]` | Matches demo-style list with quantities. |

---

## Zone 4 — Visual proof

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Sample photos | `components/pdp/sample-photos` | Static | `gallery` (overlap) | Still Unsplash/demo. **Gallery is already used in `ProductGallery`** — consider mapping the same URLs here or rename section to avoid duplicate semantics. |
| Video reviews | `components/pdp/video-review` | **Wired** | `videos.title`, `videos.subtitle`, `videos.items[]` | Maps `video_id` → YouTube embed + `i.ytimg.com` thumbnail. **Sample `video_id` values are placeholders** — replace with real 11-char IDs for working embeds. |

---

## Zone 5 — Compare

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Lens vs lens | `components/pdp/lens-vs-lens` | Static | — | No API mapping. |
| Comparison table | `components/pdp/comparison-table` | Static | `comparisons` | Sample **`comparisons.items` empty** — populate compared products + spec columns. API includes **`comparisons.cta`** (not used in UI yet). |

---

## Zone 6 — Reviews + UGC

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Reviews | `components/pdp/reviews-section` | Static | *(none in sample)* | No `reviews` / `rating` aggregate in product JSON — add **`reviews.items`**, **`rating_average`**, **`rating_count`**, **`rating_breakdown`**, media, verified flags, etc., or link to storefront review endpoint. |
| Customer photos | `components/pdp/customer-photos` | Static | — | Could map from review photos or a dedicated `customer_images` array when backend exists. |

---

## Zone 7 — Q&A

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Q&A | `components/pdp/qa-section` | **Wired** | `faq.title`, `faq.subtitle`, `faq.items[]` | Maps `author`, `question`, `answer`, `author_role`, `published_on`, `helpful_count`. Empty `faq.items` shows an empty-state line (no demo merge). “Ask a question” still non-functional CTA. |

---

## Zone 8 — Trust + logistics

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Why buy from us | `components/pdp/why-buy-from-us` | Static | `trust_signals`, `benefits` | API returns **`trust_signals`** and **`benefits`** with titles/styles — **not wired** to this component yet. Either map into `WhyBuyFromUs` or replace section with API-driven cards. |
| Service centers | `components/pdp/service-centers` | **Wired** | `service_centers.title`, `subtitle`, `items[]` | Maps `name`, `address`, `phone_number`, `working_hours`; “distance” shows **`City: {city.name}`** (no geo distance). Optional **`location`** lat/lng in API — not used for “Get directions” (still `#`). |
| Regional availability | `components/pdp/regional-availability` | Static | — | Could use fulfillment / regional flags if added to API. |

---

## Zone 9 — Re-engage + keep browsing

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Notify price drop | `components/pdp/notify-price-drop` | Static | `price` | Could pass SKU + current `amount` when wiring forms. |
| Consultation CTA | `components/pdp/consultation-cta` | Static | — | — |
| Bestsellers | `components/pdp/bestsellers` | Static | — | — |
| Related products | `components/pdp/related-products` | Static | `related_products` | Sample **`related_products.items` empty** — populate cards (name, price, image, URL/slug, badges). |
| Recently viewed | `components/pdp/recently-viewed` | Static | — | Client history; not server product JSON. |

---

## Sticky bars

| UI block | File | Status | API path(s) | Notes |
|----------|------|--------|-------------|--------|
| Sticky cart / mobile cart | `components/pdp/sticky-cart-bar`, `mobile-cart-bar` | Partial | `sku` | **Wired:** `sku` for add-to-cart. Title, thumb, rating, price on bars remain **demo** — extend props when `price` + `images` are stable. |

---

## Sample payload gaps (observed on `canon-rf-24-70mm-9005522484`)

These are the highest-signal backend fixes to reach parity with the full demo page:

1. **`description`** — null; use long-form body or structured **`blocks`**.  
2. **`images`** — empty; provide hero URLs (or rely on gallery only, but primary carousel expects `images` in many designs).  
3. **`categories`** — empty; needed for breadcrumbs and SEO.  
4. **`related_products.items`**, **`bundle.items`**, **`comparisons.items`** — empty; cross-sell and compare zones stay static.  
5. **Reviews / ratings** — not on product object; reviews section stays static.  
6. **`gallery.items` with `image: null`** — data quality; filter server-side.  
7. **`compatibility.groups[].items` with `name: null`** — data quality; breaks “full list” trust.  
8. **`videos[].video_id`** — must be real YouTube IDs for embeds.  
9. **Fulfillment / payment** — API includes `fulfillment_options`, `payment_options` (not wired to BuyBox yet); populate consistently if BuyBox should match ERP/checkout.

---

## Quick curl

```bash
curl 'http://localhost:4000/api/product?slug=canon-rf-24-70mm-9005522484' \
  --header 'Accept-Language: en'
```

Next app route (after `npm run dev`):

- `/en/product/canon-rf-24-70mm-9005522484`  
- `/ar/product/canon-rf-24-70mm-9005522484` (same JSON; `Accept-Language: ar` when Arabic fields exist)

---

## Maintenance

When the backend adds or renames fields, update **`TestApiProduct`** and the mappers in **`lib/pdp/test-product-api.ts`**, then extend this table so the contract stays the single source of truth for PDP parity work.
