import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";

import { CartSmokePanel } from "@/components/dev/cart-smoke-panel";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export const dynamic = "force-dynamic";

export default async function CartSmokePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const session = await readStorefrontSession();

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-lg font-semibold">Guest cart smoke (dev only)</h1>
      <p className="text-sm text-muted-foreground">
        Requires <code>handshake</code> cookie —{" "}
        <Link href="/dev/storefront-smoke" className="underline">
          verify handshake first
        </Link>
        . Logged out: no <code>mage</code> header is sent.
      </p>
      <p className="text-sm">
        Handshake: <strong>{session.handshake ? "present" : "missing"}</strong>
        {" · "}
        Mage: <strong>{session.mage ? "present (logged in)" : "absent (guest)"}</strong>
      </p>
      <CartSmokePanel initialQuote={session.quote ?? null} />
    </main>
  );
}
