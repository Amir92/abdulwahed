import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { routing } from "@/i18n/routing";
import { postHandshake } from "@/lib/api/handshake";
import { getOptionalStorefrontApiBaseUrl } from "@/lib/env/public";
import { STOREFRONT_SESSION_COOKIES, STORE_LOCALE_COOKIE } from "@/lib/session/constants";
import {
  handshakeCookieMaxAgeSeconds,
  isHandshakeValidForStore,
} from "@/lib/session/handshake-validation";

const intlMiddleware = createMiddleware(routing);

/** Path after `/en` or `/ar` prefix (e.g. `/ar/cart` → `/cart`). */
function stripLocalePrefix(pathname: string): string {
  if (pathname.startsWith("/en/")) return `/${pathname.slice(4)}`;
  if (pathname.startsWith("/ar/")) return `/${pathname.slice(4)}`;
  if (pathname === "/en" || pathname === "/ar") return "/";
  return pathname;
}

/** Payment callbacks keep fixed URLs (Magento / gateways) without a locale segment. */
function shouldSkipIntl(pathname: string): boolean {
  return (
    pathname.startsWith("/tamara") ||
    pathname.startsWith("/tabby") ||
    pathname.startsWith("/payment-return")
  );
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const { searchParams } = request.nextUrl;

  const legacyPaymentError = searchParams.get("error");
  if (legacyPaymentError === "true" || legacyPaymentError === "1") {
    const tamaraReturn = new URL("/tamara/return", request.url);
    tamaraReturn.searchParams.set("status", "failure");
    const orderId = searchParams.get("order_id");
    if (orderId?.trim()) tamaraReturn.searchParams.set("order_id", orderId.trim());
    return NextResponse.redirect(tamaraReturn);
  }

  // Legacy Payfort failure on homepage: `/?success=false&order_id=…`
  if ((pathname === "/" || pathname === "") && searchParams.get("success") === "false") {
    const orderId = searchParams.get("order_id")?.trim();
    if (orderId) {
      const paymentReturn = new URL("/payment-return", request.url);
      paymentReturn.searchParams.set("order_id", orderId);
      const reason = searchParams.get("reason");
      if (reason?.trim()) paymentReturn.searchParams.set("reason", reason.trim());
      return NextResponse.redirect(paymentReturn);
    }
  }

  if (shouldSkipIntl(pathname)) {
    return runStorefrontSession(request, NextResponse.next());
  }

  const intlResponse = intlMiddleware(request);
  if (intlResponse.status === 307 || intlResponse.status === 308) {
    return intlResponse;
  }

  return runStorefrontSession(request, intlResponse);
}

/** Prefix default locale when `returnUrl` has no `/en` or `/ar` segment (legacy links). */
function withDefaultLocale(path: string, defaultLocale: string): string {
  const trimmed = path?.trim() ?? "";
  if (!trimmed || trimmed.includes("undefined") || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return `/${defaultLocale}/account`;
  }
  if (trimmed.match(/^\/(en|ar)(\/|$)/)) return trimmed;
  return `/${defaultLocale}${trimmed}`;
}

async function runStorefrontSession(request: NextRequest, passThrough: NextResponse): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;
  const basePath = stripLocalePrefix(pathname);

  const mage = request.cookies.get(STOREFRONT_SESSION_COOKIES.mage)?.value;

  if (basePath === "/login" && mage) {
    const returnUrl = request.nextUrl.searchParams.get("returnUrl");
    const dest =
      returnUrl && returnUrl.startsWith("/") && !returnUrl.startsWith("//")
        ? withDefaultLocale(returnUrl, routing.defaultLocale)
        : `/${routing.defaultLocale}/account`;
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (basePath.startsWith("/checkout") || basePath.startsWith("/account")) {
    if (!mage) {
      const login = new URL(`/${routing.defaultLocale}/login`, request.url);
      login.searchParams.set("returnUrl", pathname + request.nextUrl.search);
      return NextResponse.redirect(login);
    }
  }

  if (basePath === "/success") {
    const isFailedPayment = request.nextUrl.searchParams.get("success") === "false";
    if (!isFailedPayment) {
      if (!mage) {
        const login = new URL(`/${routing.defaultLocale}/login`, request.url);
        login.searchParams.set("returnUrl", `${pathname}${request.nextUrl.search}`);
        return NextResponse.redirect(login);
      }
    }
  }

  const store = request.cookies.get(STORE_LOCALE_COOKIE)?.value ?? routing.defaultLocale;
  const handshake = request.cookies.get(STOREFRONT_SESSION_COOKIES.handshake)?.value;
  if (isHandshakeValidForStore(handshake, store)) {
    return passThrough;
  }

  if (!getOptionalStorefrontApiBaseUrl()) {
    return passThrough;
  }

  try {
    const result = await postHandshake(store);

    if (!result.token || result.httpStatus < 200 || result.httpStatus >= 300) {
      return passThrough;
    }

    const redirectUrl = request.nextUrl.clone();
    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(STOREFRONT_SESSION_COOKIES.handshake, result.token, {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: handshakeCookieMaxAgeSeconds(result.token),
    });

    return response;
  } catch {
    return passThrough;
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
