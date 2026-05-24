import { NextResponse } from "next/server";

import { postHandshake } from "@/lib/api/handshake";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  STOREFRONT_SESSION_COOKIES,
  STORE_LOCALE_COOKIE,
} from "@/lib/session/constants";
import { handshakeCookieMaxAgeSeconds } from "@/lib/session/handshake-validation";

/**
 * Dev-only: POST /handshake, set `handshake` cookie, redirect back to smoke page.
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  const store =
    new URL(request.url).searchParams.get("store") ??
    process.env.NEXT_PUBLIC_STORE_LOCALE ??
    "ar";

  const smokeUrl = new URL("/dev/storefront-smoke", request.url);

  let result: Awaited<ReturnType<typeof postHandshake>>;
  try {
    result = await postHandshake(store);
  } catch (e) {
    const message = e instanceof Error ? e.message : "handshake failed";
    smokeUrl.searchParams.set("error", message);
    return NextResponse.redirect(smokeUrl);
  }

  if (!result.token || result.httpStatus < 200 || result.httpStatus >= 300) {
    smokeUrl.searchParams.set("hs_status", String(result.httpStatus));
    if (result.bodyPreview) {
      smokeUrl.searchParams.set("hs_preview", result.bodyPreview.slice(0, 120));
    }
    return NextResponse.redirect(smokeUrl);
  }

  const redirect = NextResponse.redirect(smokeUrl);
  redirect.cookies.set(STOREFRONT_SESSION_COOKIES.handshake, result.token, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: false,
    maxAge: handshakeCookieMaxAgeSeconds(result.token),
  });
  redirect.cookies.set(STORE_LOCALE_COOKIE, store, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: false,
    maxAge: 60 * 60 * 24 * 365,
  });

  return redirect;
}
