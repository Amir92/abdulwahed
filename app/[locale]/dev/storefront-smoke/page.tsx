import { Link } from "@/i18n/navigation";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { postHandshake } from "@/lib/api/handshake";
import { fetchHeaderJson } from "@/lib/api/header-json";
import { getOptionalStorefrontApiBaseUrl } from "@/lib/env/public";
import { STOREFRONT_SESSION_COOKIES } from "@/lib/session/constants";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ hs_status?: string; hs_preview?: string; error?: string }>;
};

/**
 * Development-only smoke check: middleware should set `handshake`;
 * this page also probes POST /handshake directly so API URL issues are visible.
 */
export default async function StorefrontSmokePage({ searchParams }: PageProps) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const query = await searchParams;
  const apiConfigured = Boolean(getOptionalStorefrontApiBaseUrl());
  const store = process.env.NEXT_PUBLIC_STORE_LOCALE ?? "ar";

  const jar = await cookies();
  const handshake = jar.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;

  let probe: Awaited<ReturnType<typeof postHandshake>> | null = null;
  if (apiConfigured) {
    try {
      probe = await postHandshake(store);
    } catch (e) {
      probe = {
        url: `${getOptionalStorefrontApiBaseUrl()}/handshake`,
        store,
        httpStatus: 0,
        token: null,
        bodyPreview: "",
        fetchError: e instanceof Error ? e.message : "postHandshake failed",
      };
    }
  }

  let headerStatus: number | null = null;
  let headerError: string | null = null;

  if (!handshake) {
    if (!apiConfigured) {
      headerError =
        "NEXT_PUBLIC_API_BASEURL is not set — middleware and this page cannot call POST /handshake.";
    } else if (probe && probe.httpStatus !== 200) {
      headerError = `POST /handshake returned HTTP ${probe.httpStatus}. Fix the base URL (copy from working legacy .env) — response preview: ${probe.bodyPreview || "(empty)"}`;
    } else if (probe && !probe.token) {
      headerError = `POST /handshake returned ${probe.httpStatus} but no token field in JSON. Preview: ${probe.bodyPreview}`;
    } else {
      headerError =
        "No handshake cookie on this request. Use “Set handshake cookie” below, or check middleware redirect in Network.";
    }
  } else {
    try {
      const res = await fetchHeaderJson(handshake);
      headerStatus = res.status;
      if (!res.ok) {
        headerError = await res.text().catch(() => res.statusText);
      }
    } catch (e) {
      headerError = e instanceof Error ? e.message : "Request failed";
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8 font-mono text-sm">
      <h1 className="text-lg font-semibold">Storefront smoke (dev only)</h1>

      <p className="text-muted-foreground">
        Middleware calls <code className="rounded bg-muted px-1">POST /handshake</code> when the
        cookie is missing, then redirects once. This page also probes the same endpoint so a wrong{" "}
        <code className="rounded bg-muted px-1">NEXT_PUBLIC_API_BASEURL</code> shows up here (e.g.{" "}
        <strong>404 Not Found</strong>).
      </p>

      <ul className="list-inside list-disc space-y-1">
        <li>
          <code>NEXT_PUBLIC_API_BASEURL</code>:{" "}
          <strong>{apiConfigured ? getOptionalStorefrontApiBaseUrl() : "missing"}</strong>
        </li>
        <li>
          Store sent to handshake: <strong>{store}</strong>
        </li>
        <li>
          Handshake cookie on this request:{" "}
          <strong>{handshake ? `${handshake.slice(0, 24)}…` : "absent"}</strong>
        </li>
        {probe ? (
          <>
            <li>
              Direct probe <code>POST /handshake</code>: HTTP{" "}
              <strong>{probe.httpStatus || "—"}</strong>
              {probe.fetchError ? ` (${probe.fetchError})` : null}
            </li>
            <li>
              Token in response: <strong>{probe.token ? "yes" : "no"}</strong>
            </li>
            {probe.bodyPreview ? (
              <li className="break-all">
                Body preview: <strong>{probe.bodyPreview}</strong>
              </li>
            ) : null}
          </>
        ) : null}
        <li>
          <code>GET /json/header</code>: <strong>{headerStatus ?? "—"}</strong>
        </li>
        {headerError ? (
          <li className="text-destructive">
            Error: <strong>{headerError}</strong>
          </li>
        ) : null}
        {query.error ? (
          <li className="text-destructive">
            Bootstrap: <strong>{query.error}</strong>
          </li>
        ) : null}
        {query.hs_status ? (
          <li className="text-destructive">
            Bootstrap handshake HTTP <strong>{query.hs_status}</strong>
            {query.hs_preview ? ` — ${decodeURIComponent(query.hs_preview)}` : null}
          </li>
        ) : null}
      </ul>

      <div>
        <Link
          href="/dev/storefront-smoke/set-handshake"
          className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          Set handshake cookie (POST + redirect)
        </Link>
        <span className="ml-3 text-muted-foreground">
          or reload after fixing <code>.env.local</code>
        </span>
      </div>
    </main>
  );
}
