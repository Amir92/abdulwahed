"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useEffect } from "react";

import { clearQuoteAfterSuccessAction } from "@/app/actions/success";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import type { OrderSummaryView } from "@/lib/orders/map-order-summary";
import { CheckCircle2, Copy, Package, Truck } from "lucide-react";

type SuccessPageClientProps = {
  order: OrderSummaryView;
  orderIdFromUrl: string;
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SuccessPageClient({ order, orderIdFromUrl }: SuccessPageClientProps) {
  const displayId = order.incrementId ?? orderIdFromUrl;
  const greetingName = order.customerName.split(" ")[0] ?? null;
  const notifyEmail = order.email;
  const notifyPhone = order.phone;

  useEffect(() => {
    void clearQuoteAfterSuccessAction();
  }, []);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />

      <main className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">
        <div className="mb-6 flex flex-col items-center text-center gap-3">
          <div className="rounded-full bg-green-100 p-5">
            <CheckCircle2 className="h-14 w-14 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Thank you{greetingName ? `, ${greetingName}` : ""}!
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground leading-relaxed">
            {notifyEmail ? (
              <>
                A confirmation will be sent to{" "}
                <span className="font-semibold text-foreground">{notifyEmail}</span>
                {notifyPhone ? (
                  <>
                    {" "}
                    and SMS to{" "}
                    <span className="font-semibold text-foreground">{notifyPhone}</span>
                  </>
                ) : null}
                .
              </>
            ) : (
              "Your order has been placed successfully."
            )}
          </p>

          <div className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2 text-sm font-bold text-foreground">
            <span>Order #{displayId}</span>
            <button
              type="button"
              className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
              onClick={() => navigator.clipboard?.writeText(displayId)}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          <p className="flex items-start gap-2 text-xs text-muted-foreground max-w-lg">
            <Truck className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
            Estimated delivery: 2 days in main cities, up to 5 days elsewhere.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {order.items.length > 0 ? (
              <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Order items
                </h2>
                <ul className="space-y-3">
                  {order.items.map((item) => (
                    <li
                      key={`${item.sku}-${item.name}`}
                      className="flex gap-3 items-center border-b border-border pb-3 last:border-0 last:pb-0"
                    >
                      <div className="relative h-16 w-16 flex-shrink-0 rounded-xl overflow-hidden bg-secondary/40">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground line-clamp-2">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                      </div>
                      <span className="text-sm font-bold text-foreground flex-shrink-0">
                        &#x20C1; {(item.price * item.qty).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="rounded-2xl border border-border bg-card p-4 md:p-5 grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <h3 className="font-bold text-foreground mb-2">Order information</h3>
                <p className="text-muted-foreground">
                  Date:{" "}
                  <span className="text-foreground font-medium">
                    {formatDate(order.createdAt)}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Status:{" "}
                  <span className="text-foreground font-medium capitalize">
                    {order.status}
                  </span>
                </p>
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Payment & delivery</h3>
                <p className="text-muted-foreground">
                  Payment:{" "}
                  <span className="text-foreground font-medium">{order.paymentMethod}</span>
                </p>
                <p className="text-muted-foreground">
                  Shipping:{" "}
                  <span className="text-foreground font-medium">{order.shippingMethod}</span>
                </p>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-1">
            <div className="rounded-2xl border border-border bg-card p-4 md:p-5 space-y-3 lg:sticky lg:top-24">
              <h2 className="text-base font-bold text-foreground">Order total</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground font-medium">
                    &#x20C1; {order.subtotal.toLocaleString()}
                  </span>
                </div>
                {order.discount > 0 ? (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">
                      -&#x20C1; {order.discount.toLocaleString()}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-foreground font-medium">
                    {order.shipping === 0 ? "FREE" : `&#x20C1; ${order.shipping.toLocaleString()}`}
                  </span>
                </div>
                {order.tax > 0 ? (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span>
                    <span className="text-foreground font-medium">
                      &#x20C1; {order.tax.toLocaleString()}
                    </span>
                  </div>
                ) : null}
              </div>
              <div className="border-t border-border pt-3 flex justify-between items-center">
                <span className="font-bold text-foreground">Grand total</span>
                <span className="text-xl font-bold text-foreground">
                  &#x20C1; {order.grandTotal.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Button asChild className="h-11 rounded-xl bg-brand-gradient text-white font-bold">
                  <Link href="/">Continue shopping</Link>
                </Button>
                <Button asChild variant="outline" className="h-11 rounded-xl">
                  <Link href={`/account/orders/${order.orderId}`}>View order details</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
