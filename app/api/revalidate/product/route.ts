import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import {
  fetchPdpProductIndex,
  pdpDocumentCacheTag,
  pdpIndexCacheTag,
  pdpSkuCacheTag,
} from "@/lib/pdp/pdp-api";
import { routing } from "@/i18n/routing";

type RevalidateBody = {
  sku?: string;
  slug?: string;
  locale?: string;
  /** When true, also invalidates `GET /api/products` index for `locale` (or both locales). */
  revalidateIndex?: boolean;
};

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  if (!secret || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: RevalidateBody;
  try {
    body = (await req.json()) as RevalidateBody;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const tags: string[] = [];

  const sku = body.sku?.trim();
  const slug = body.slug?.trim();
  const locale = body.locale?.trim();

  if (sku) {
    tags.push(pdpSkuCacheTag(sku));
    if (!slug) {
      for (const loc of routing.locales) {
        try {
          const index = await fetchPdpProductIndex(loc);
          const row = index.find((p) => p.sku === sku);
          if (row) tags.push(pdpDocumentCacheTag(loc, row.slug));
        } catch {
          /* index unavailable — still revalidate sku tag */
        }
      }
    }
  }

  if (slug && locale) {
    tags.push(pdpDocumentCacheTag(locale, slug));
  }

  if (body.revalidateIndex) {
    const locales = body.locale?.trim() ? [body.locale.trim()] : ["en", "ar"];
    for (const locale of locales) {
      tags.push(pdpIndexCacheTag(locale));
    }
  }

  if (tags.length === 0) {
    return NextResponse.json(
      { ok: false, error: "provide sku and/or slug+locale" },
      { status: 400 }
    );
  }

  for (const tag of [...new Set(tags)]) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json({ ok: true, tags: [...new Set(tags)] });
}
