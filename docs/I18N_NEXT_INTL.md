# Multilingual routing (`next-intl`, Next.js 16)

Storefront URLs use a **locale prefix**: **`https://<host>/ar/...`** and **`https://<host>/en/...`**. Visiting **`/`** redirects to the best locale (cookie `awh_store`, `Accept-Language`, then default **`ar`**) via middleware.

## Stack

- **`next-intl@4`** — recommended App Router i18n for Next.js ([docs](https://next-intl.dev)).
- **`next.config.mjs`** — `createNextIntlPlugin('./i18n/request.ts')` wires server request config.

## Project layout

| Path | Role |
|------|------|
| `i18n/routing.ts` | `defineRouting({ locales: ['ar','en'], defaultLocale: 'ar', localePrefix: 'always', localeCookie: { name: 'awh_store', … } })` — aligns UI locale with legacy store cookie. |
| `i18n/request.ts` | `getRequestConfig` — loads `messages/{locale}.json`. |
| `i18n/navigation.ts` | `createNavigation(routing)` → **`Link`**, **`redirect`**, **`useRouter`**, **`usePathname`**, **`getPathname`**. |
| `messages/ar.json`, `messages/en.json` | ICU message bundles (expand as you translate UI). |
| `middleware.ts` | Composes **next-intl** routing with existing **handshake**, **login guards**, and **legacy payment query** handling. |
| `app/[locale]/layout.tsx` | `NextIntlClientProvider`, `setRequestLocale`, `dir`/`lang` wrapper (`rtl` for Arabic). |
| `app/layout.tsx` | Root shell (`<html>` / `<body>`), cart session — unchanged except `suppressHydrationWarning` on `<html>`. |

## Rules for new code

1. **Internal links** — use **`import { Link } from '@/i18n/navigation'`** with `href="/cart"` (no locale segment); the library prefixes `/ar` or `/en`.
2. **Server redirects** — use **`import { redirect } from '@/i18n/navigation'`** (same path rules). Keep **`redirect` from `next/navigation`** only for **non-localized** routes (e.g. `/payment-return`).
3. **Client navigation** — use **`useRouter` from `@/i18n/navigation`** so `push('/checkout')` stays locale-aware.
4. **Locale in server helpers** — `getLocale()` from `next-intl/server` when building strings (e.g. `returnUrl` for `/success`). Use **`withActiveLocale`** from `lib/i18n/with-active-locale.ts` when a path might omit the prefix.
5. **Translations** — `useTranslations('Namespace')` in client, `getTranslations` in RSC; add keys to both JSON files.

## Paths **without** `/ar` or `/en`

These stay at the **root** for fixed external callback URLs:

- `/payment-return`
- `/tabby/return`
- `/tamara/return`

Middleware skips next-intl for those prefixes so Magento/gateways do not need new return URLs immediately.

## PDP / ISR note

When you add **`/api/revalidate/...`**, add an **`api`** segment exclusion to the middleware matcher if those handlers must not run through next-intl (see [next-intl matcher](https://next-intl.dev/docs/routing/middleware#matcher-config)).
