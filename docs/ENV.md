# Environment variables (`v0-awh-new`)

Copy from **`abdulwahed-nextjs/.env`** into **`v0-awh-new/.env.local`** (never commit `.env.local`).

## Required now (handshake + storefront API)

| Variable | Example / notes |
|----------|-----------------|
| `NEXT_PUBLIC_API_BASEURL` | **`https://api.awahed.com/api/v1`** — must include `/api/v1`; without it, `POST /handshake` returns **404** |
| `NEXT_PUBLIC_STORE_LOCALE` | `ar` (sent as `{ store }` on handshake) |
| `NEXT_PUBLIC_IMG_BASEURL` | `https://imgs.awahed.com/media` — product/media URLs |

## Required soon (auth + cart + checkout)

| Variable | When |
|----------|------|
| `NEXTAUTH_SECRET` | Customer login (NextAuth or equivalent) |
| `NEXTAUTH_URL` | `http://localhost:3000` locally |
| `NEXT_PUBLIC_WEBSITE_URL` | Canonical site URL |
| `NEXT_PUBLIC_ADMIN_TOKEN` | Fees, ERP voucher, some admin-backed cart calls (empty in legacy prod env — confirm with backend) |
| `NEXT_PUBLIC_HANDSHAKE_MAX_AGE` | Cookie lifetime fallback (seconds), legacy uses `2505600` |

## Search (Algolia)

| Variable |
|----------|
| `NEXT_PUBLIC_APP_ID` |
| `NEXT_PUBLIC_API_KEY` |
| `NEXT_PUBLIC_ALGOLIA_IDX_AR` |
| `NEXT_PUBLIC_ALGOLIA_IDX_EN` |

## Payments

| Variable | Provider |
|----------|----------|
| `NEXT_PUBLIC_PAYFORT_FORM_URL` | Payfort |
| `NEXT_PUBLIC_TABBY_*` | Tabby |
| `NEXT_PUBLIC_TAMARA_*` | Tamara limits on PDP |
| `NEXT_PUBLIC_MERCHANT_ID`, `NEXT_PUBLIC_APPLE_URL`, certificates | Apple Pay |

## Maps & AWS

| Variable | Usage |
|----------|--------|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_TOKEN` | Address / store pickup maps |
| `AWS_*`, `NEXT_PUBLIC_AWS_*` | Personalize (server routes only) |

## PDP test JSON API (local CMS / Strapi-style)

Used by **`/[locale]/product/[slug]`** (ISR PDP). Defaults to **`http://127.0.0.1:4002`**.

| Variable | Notes |
|----------|--------|
| `PDP_API_BASE` | Server-only PDP API base (preferred). Example: `http://localhost:4002` |
| `PDP_TEST_API_BASE` | Alias of `PDP_API_BASE` |
| `NEXT_PUBLIC_PDP_API_BASE` | Same, if needed in client code later |
| `REVALIDATE_SECRET` | Header `x-revalidate-secret` for `POST /api/revalidate/product` |

## Local dev checklist

1. `cp .env.example .env.local` and paste values from legacy `.env`.
2. Set `NEXTAUTH_URL` / `NEXT_PUBLIC_WEBSITE_URL` to `http://localhost:3000`.
3. Point Tabby success/cancel/failure to local routes or staging URLs as needed.
4. Restart: `npm run dev`.
5. Verify: `curl -X POST "$NEXT_PUBLIC_API_BASEURL/handshake" -H 'Content-Type: application/json' -d '{"store":"ar"}'` → **200** + `token`.
6. Open `/dev/storefront-smoke`.
