import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { categoriesCacheTag } from "@/lib/catalog/categories-api";
import { routing } from "@/i18n/routing";

type RevalidateBody = {
  locale?: string;
};

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  if (!secret || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: RevalidateBody = {};
  try {
    const text = await req.text();
    if (text.trim()) {
      body = JSON.parse(text) as RevalidateBody;
    }
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const locales = body.locale?.trim()
    ? [body.locale.trim()]
    : [...routing.locales];

  const tags = locales.map((locale) => categoriesCacheTag(locale));

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json({ ok: true, tags });
}
