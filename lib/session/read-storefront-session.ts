import "server-only";

import { cookies } from "next/headers";

import { STOREFRONT_SESSION_COOKIES } from "@/lib/session/constants";

export type StorefrontSession = {
  handshake: string | undefined;
  mage: string | undefined;
  quote: string | undefined;
};

export async function readStorefrontSession(): Promise<StorefrontSession> {
  const jar = await cookies();
  return {
    handshake: jar.get(STOREFRONT_SESSION_COOKIES.handshake)?.value,
    mage: jar.get(STOREFRONT_SESSION_COOKIES.mage)?.value,
    quote: jar.get(STOREFRONT_SESSION_COOKIES.quote)?.value,
  };
}
