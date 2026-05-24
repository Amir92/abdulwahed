# PDP data + caching (Next.js 16.0.10)

This guide is for a **new backend PDP endpoint** (not the legacy `GET /search/product/:sku` in `API_INTEGRATION_PLAN.md` unless you choose to keep the same contract). It describes how to cache **without a time-based TTL** and **refresh only when your backend (or a job) tells Next to**, using **cache tags** and **Next 16–current APIs**.

**Stack in this repo:** `next@16.0.10`, `react@19.2.0` (App Router).

---

## 1. What you want (mapped to Next.js)

| Requirement | Next.js mechanism |
|-------------|-------------------|
| Page data cached “forever” until you say so | `fetch(..., { next: { revalidate: false, tags: [...] } })` — `revalidate: false` = *indefinite* Data Cache entry until invalidated ([fetch `next.revalidate`](https://nextjs.org/docs/app/api-reference/functions/fetch)). |
| Invalidate one product when CMS/ERP updates it | [`revalidateTag`](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) with a **stable tag per SKU** (or per product id). |
| “Warm” cache after deploy or bulk import | First **HTTP visit** to the PDP route populates cache; optionally **prefetch** URLs from a script, or call your revalidate/warm **Route Handler** after tag invalidation so the *next* visit is fast. |
| **Build:** prerender + cache **every** product | [`generateStaticParams`](https://nextjs.org/docs/app/api-reference/functions/generate-static-params) returns all `{ sku }` values; build runs your page + tagged `fetch` per SKU. |
| **New SKU** after deploy | Default **`dynamicParams: true`**: first hit to `/product/[sku]` **generates on demand** and fills the same tagged cache; optional **warm endpoint** to hit that URL before users do. |

**Important:** With `revalidate: false`, Next does **not** run a periodic ISR timer. Updates happen only when you call **`revalidateTag`** (or `revalidatePath`), on **first request** for unknown static params, or when the cache entry is evicted by the platform (rare; treat as edge case).

**“ISR” in your wording:** you mean **on-demand** updates (webhook → revalidate tag/path) + **optional** first-request generation for SKUs not built at deploy — not a timed `revalidate: 3600` loop.

---

## 2. Next 16: use current APIs, avoid deprecated ones

### `revalidateTag` (two arguments)

The **single-argument** `revalidateTag(tag)` form is **deprecated**. Use:

```ts
import { revalidateTag } from "next/cache";

revalidateTag("product:5002699", "max");
```

- **`"max"`** (recommended): stale-while-revalidate style — next visitor may get stale briefly while fresh data loads ([docs](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)).
- For webhooks that need **immediate** expiry: `revalidateTag(tag, { expire: 0 })` or see **`updateTag`** for server-action “read your own write” cases ([same page](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)).

### Tag naming

- Use a **prefix + id**, e.g. `product:${sku}` or `pdp:v2:${productId}`.
- Max **256 characters** per tag, max **128** tags per entry ([fetch tags](https://nextjs.org/docs/app/api-reference/functions/fetch)).

---

## 3. Recommended data layer (no `cacheComponents` required)

This is the **smallest, clearest** way to get “infinite cache + tag invalidation” and matches the official `fetch` extension.

### Server-only helper (example shape)

```ts
// lib/pdp/fetch-pdp-document.ts  (example — adjust URL/headers to your new API)
import { getStorefrontApiBaseUrl } from "@/lib/env/public";

export function pdpCacheTag(sku: string) {
  return `product:${sku}`;
}

export async function fetchPdpDocument(sku: string, handshake: string) {
  const base = getStorefrontApiBaseUrl();
  const url = `${base}/v2/pdp/${encodeURIComponent(sku)}`; // NEW endpoint — replace path

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${handshake}` },
    cache: "force-cache",
    next: {
      revalidate: false,
      tags: [pdpCacheTag(sku)],
    },
  });

  if (!res.ok) throw new Error(`PDP ${res.status}`);
  return res.json() as Promise<unknown>;
}
```

**Notes:**

- **`revalidate: false`** = no time-based revalidation ([fetch docs](https://nextjs.org/docs/app/api-reference/functions/fetch)).
- **`tags`** = what your **warm/revalidate API** will target.
- If PDP is **public** and the new endpoint does **not** need `handshake`, omit the header; the caching pattern is unchanged.
- **Do not** read `cookies()` inside a helper you want fully static unless you intentionally tie cache to user — for a catalog PDP, prefer **anonymous** fetch or pass **only** `sku` (and locale query param if needed) so entries are shared.

---

## 4. “Warm through API” (on-demand revalidation)

Expose a **Route Handler** (or server action) that your backend calls with a **secret** (header or signed body). Never expose the secret to the browser.

```ts
// app/api/revalidate/product/route.ts  (example)
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { pdpCacheTag } from "@/lib/pdp/fetch-pdp-document";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const body = (await req.json()) as { sku?: string };
  if (!body.sku) {
    return NextResponse.json({ ok: false, error: "missing sku" }, { status: 400 });
  }

  revalidateTag(pdpCacheTag(body.sku), "max");
  return NextResponse.json({ ok: true, tag: pdpCacheTag(body.sku) });
}
```

**“Warm” after revalidate:** `revalidateTag` marks data stale; the **next** request that uses that tag refetches. To warm proactively, **HTTP GET** the PDP URL (server-side cron, queue worker, or pipeline step) after calling this endpoint.

---

## 5. Next 16 **Cache Components** (`cacheComponents` + `use cache`)

Optional, for teams that want **explicit** component/function caching and **PPR** ([`cacheComponents`](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents)).

- Enable in `next.config.mjs`: `cacheComponents: true`.
- Use **`'use cache'`** + **`cacheTag()`** from `next/cache` for cached units ([`use cache`](https://nextjs.org/docs/app/api-reference/directives/use-cache), [`cacheTag`](https://nextjs.org/docs/app/api-reference/functions/cacheTag)).
- **`cacheLife()`** presets (`max`, `days`, …) include **time-based** `revalidate` / `expire` windows ([`cacheLife`](https://nextjs.org/docs/app/api-reference/functions/cacheLife)) — they are **not** “tag-only, no TTL”. For **strict** tag-only infinite cache of remote JSON, the **tagged `fetch` + `revalidate: false`** pattern in §3 remains the most direct.

**Hybrid (common):** `cacheComponents: true` for layout/shell, and **inside** a `'use cache'` function call **`fetch(..., { next: { revalidate: false, tags: [...] } })`** so the remote payload behavior stays “infinite until tag”.

**Rule from docs:** read `cookies()` / `headers()` **outside** `'use cache'` scopes and pass values as **arguments** into cached functions ([`use cache` — cookies/headers](https://nextjs.org/docs/app/api-reference/directives/use-cache)).

---

## 6. PDP route shape (App Router)

1. **Dynamic segment:** e.g. `app/product/[sku]/page.tsx` (or `/p/[sku]`).
2. **Server Component** loads: `const data = await fetchPdpDocument(sku, …)` (or your mapper).
3. **`generateMetadata`:** call the same cached fetch (or a thin wrapper) so metadata benefits from the same cache entry.
4. **`generateStaticParams`:** see **§7** — return **all** SKUs you want built during `next build`.
5. **`dynamicParams`:** keep default **`true`** so **new** SKUs not in the last build still work (see **§8**).

---

## 7. Build-time: cache / prerender **all** products

At **`next build`**, Next calls **`generateStaticParams`** once, then renders one static payload per returned param (unless the segment is fully dynamic). Each render runs your **tagged** `fetchPdpDocument(sku)` — that fills the **Data Cache** for each SKU with **`revalidate: false`**, same as runtime.

### Backend dependency: SKU index

You need a way to list **every** SKU (or slug) at build time, for example:

- `GET /v2/products/skus` with pagination (`cursor` / `page`) until empty, **or**
- A nightly export file in object storage that CI downloads and feeds into `generateStaticParams`.

The **PDP document** endpoint alone does not enumerate the catalog unless you add that contract.

### Example shape (pseudo-code)

```ts
// app/product/[sku]/page.tsx
export async function generateStaticParams() {
  const skus = await fetchAllSkusFromV2Index(); // implement with env + server-only fetch (no user cookies)
  return skus.map((sku) => ({ sku }));
}

// Optional: document intent
export const dynamicParams = true; // default — allow SKUs not in this list after deploy
```

### Scale and CI

| Concern | Mitigation |
|--------|------------|
| **Build duration** | Paginate index in `generateStaticParams` (single function can still return a large array — watch **timeout** on your CI image); or split by store/locale with multiple app instances. |
| **API rate limits** | Throttle inside index fetch; coordinate with backend. |
| **Stale until next build** | Long tail not in build is fine if **`dynamicParams: true`**; or rely entirely on **on-demand first visit** + **tag revalidation** for updates. |

---

## 8. New product after deploy (on-demand “ISR” + your endpoint)

### Behavior (default `dynamicParams: true`)

1. A **new** SKU was **not** in `generateStaticParams` on the last build.
2. The **first** `GET` to `https://your-site/product/{newSku}` still renders the page: Next runs the Server Component, **`fetchPdpDocument`** runs, response is stored under the **`product:{sku}`** tag with **no time TTL**.
3. No webhook is **required** for the product to appear — only for **refreshing** after updates (below).

### When your **endpoint** is still required

| Event | Suggested handler |
|-------|-------------------|
| **Product created** (optional warm) | `POST /api/warm/pdp` with `{ sku }` + secret → server-side `fetch` your **public** PDP URL for that SKU so the first real user gets a cache hit. |
| **Product updated** (price, title, stock, media) | `POST /api/revalidate/product` → `revalidateTag(pdpCacheTag(sku), "max")` (and optionally **`revalidatePath(`/product/${sku}`)** if you also cache at the route layer in ways tags do not cover). |
| **Product deleted / unpublished** | Same tag + path revalidation; return **404** from page when API says gone. |

For a **brand-new** SKU, **`revalidateTag`** does not “create” cache — it only invalidates existing tagged entries. Creation is **first render** or your **warm** route.

---

## 9. Checklist before implementation

- [ ] Confirm **new endpoint** URL, auth (handshake vs public), and **stable id** for tags (SKU vs internal id).
- [ ] Add **`REVALIDATE_SECRET`** (or signed JWT from backend) for the revalidate Route Handler.
- [ ] Decide **locale/store**: if it affects JSON, include it in **fetch URL** or tags, e.g. `product:${store}:${sku}`.
- [ ] Provide **SKU index** API (or static export) for **`generateStaticParams`** (full build cache).
- [ ] Document for backend: **revalidate** webhook on product **update**; optional **warm** webhook on **create**; optionally **prefetch** PDP URLs after deploy.
- [ ] After enabling **`cacheComponents`**, run through [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16) and [Migrating to Cache Components](https://nextjs.org/docs/app/guides/migrating-to-cache-components) if you use `'use cache'` widely.

---

## 10. Relation to `API_INTEGRATION_PLAN.md`

The plan still lists legacy **`GET /search/product/:sku`** as a building block. Your **new v2 PDP contract** supersedes that for the new app once agreed; **this document’s caching pattern applies to any HTTP PDP document** regardless of path version.

---

## 11. Summary flow

```text
next build
  → generateStaticParams() loads ALL skus from v2 index
  → for each sku: render page → fetchPdpDocument (revalidate: false, tag product:{sku})

Runtime: new SKU (not in build)
  → GET /product/{sku} renders once → same fetch + tag

Backend: product updated
  → POST /api/revalidate/product { sku } → revalidateTag("product:"+sku, "max")

Backend: want zero cold start for new SKU
  → POST /api/warm/pdp { sku } → fetch(origin + "/product/"+sku) with secret
```
