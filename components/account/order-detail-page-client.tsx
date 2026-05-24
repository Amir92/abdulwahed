"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  MapPin,
  CreditCard,
  ChevronRight,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Package,
  PhoneCall,
  ArrowLeft,
  Copy,
  Check,
  Star,
  Download,
} from "lucide-react";

import { AccountSidebarNav } from "@/components/account/account-sidebar-nav";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import { buildPrintOrderInvoiceUrl } from "@/lib/env/public";
import { normalizeOrderStatusForUi, type AccountCustomerView } from "@/lib/customer/account-mappers";
import type { OrderTimelineStep } from "@/lib/orders/order-timeline";
import { buildOrderTimelineSteps } from "@/lib/orders/order-timeline";
import type { OrderSummaryView } from "@/lib/orders/map-order-summary";
import type { OrderTrackingView } from "@/lib/orders/map-order-tracking";

function statusBadgeConfig(ui: string): { label: string; color: string; icon: React.ReactNode } {
  const map: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    processing: { label: "Processing", color: "bg-amber-100 text-amber-700", icon: <Clock className="h-3.5 w-3.5" /> },
    shipped: { label: "Shipped", color: "bg-blue-100 text-blue-700", icon: <Truck className="h-3.5 w-3.5" /> },
    delivered: { label: "Delivered", color: "bg-green-100 text-green-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", icon: <XCircle className="h-3.5 w-3.5" /> },
  };
  return map[ui] ?? map.processing;
}

function formatPlacedAt(iso: string | null): string {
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

function formatEstDeliveryHeader(isoLabel: string | null): string | null {
  if (!isoLabel) return null;
  const cut = isoLabel.indexOf(",");
  return cut > 0 ? isoLabel.slice(0, cut).trim() : isoLabel;
}

function OrderTrackingTimeline({ steps }: { steps: OrderTimelineStep[] }) {
  return (
    <ol className="list-none m-0 p-0">
      {steps.map((step, i) => (
        <li key={step.key} className="flex gap-4">
          <div className="flex flex-col items-center w-6 flex-shrink-0">
            {step.state === "done" ? (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </div>
            ) : step.state === "current" ? (
              <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-background">
                <span className="h-2 w-2 rounded-full bg-primary" />
              </div>
            ) : (
              <div className="h-6 w-6 rounded-full border-2 border-muted-foreground/30 bg-background" />
            )}
            {i < steps.length - 1 ? (
              <div
                className={`w-0.5 flex-1 min-h-[28px] mt-1 ${step.state === "done" ? "bg-primary" : "bg-border"}`}
              />
            ) : null}
          </div>
          <div className={`flex-1 min-w-0 ${i < steps.length - 1 ? "pb-8" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-2 gap-y-1">
              <p className="font-semibold text-foreground text-sm">{step.title}</p>
              {step.badge ? (
                <span className="text-xs font-semibold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 shrink-0">
                  {step.badge}
                </span>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{step.subtitle}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export type OrderDetailPageClientProps = {
  order: OrderSummaryView;
  customer: AccountCustomerView | null;
  tracking: OrderTrackingView | null;
  trackingError: string | null;
};

export function OrderDetailPageClient({ order, customer, tracking, trackingError }: OrderDetailPageClientProps) {
  const [copied, setCopied] = useState(false);
  const statusUi = normalizeOrderStatusForUi(order.status);
  const cfg = statusBadgeConfig(statusUi);
  const displayId = order.incrementId.startsWith("AWH") ? order.incrementId : `ON${order.incrementId}`;

  const { steps, estimatedDeliveryLabel } = useMemo(() => {
    const ui = statusUi as "processing" | "shipped" | "delivered" | "cancelled";
    return buildOrderTimelineSteps(order, ui, tracking);
  }, [order, statusUi, tracking]);

  const estHeader = formatEstDeliveryHeader(estimatedDeliveryLabel);

  const invoiceHref = useMemo(() => {
    if (!customer?.id) return null;
    return buildPrintOrderInvoiceUrl(customer.id, order.orderId);
  }, [customer?.id, order.orderId]);

  function copyOrderId() {
    void navigator.clipboard.writeText(displayId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <HeaderV2 />

      <main className="mx-auto max-w-7xl px-4 py-6 pb-28 md:pb-8">
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/account" className="hover:text-foreground transition-colors">
            Account
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/account/orders" className="hover:text-foreground transition-colors">
            My Orders
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium">{displayId}</span>
        </div>

        <div className="flex gap-6">
          <AccountSidebarNav activeLabel="Order History" customer={customer} />

          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href="/account/orders"
                    className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Link>
                  <span className="text-muted-foreground">/</span>
                  <h1 className="text-lg font-bold text-foreground">Order {displayId}</h1>
                  <button
                    type="button"
                    onClick={copyOrderId}
                    style={{ minHeight: 0 }}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Placed on {formatPlacedAt(order.createdAt)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 justify-end">
                {invoiceHref ? (
                  <Button variant="outline" style={{ minHeight: 0 }} className="h-9 gap-2 rounded-xl text-sm" asChild>
                    <a href={invoiceHref} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4" />
                      Invoice
                    </a>
                  </Button>
                ) : null}
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.color}`}>
                  {cfg.icon} {cfg.label}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <h2 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Delivery
              </h2>
              <p className="text-sm text-muted-foreground">{order.shippingMethod}</p>
              <p className="text-xs text-muted-foreground mt-2 capitalize">Store status: {order.status.replace(/_/g, " ")}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  Order Tracking
                </h2>
                {estHeader ? (
                  <p className="text-xs text-muted-foreground">
                    Est. delivery: <span className="font-medium text-foreground">{estHeader}</span>
                  </p>
                ) : null}
              </div>

              <OrderTrackingTimeline steps={steps} />

              {trackingError ? (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive mt-4">
                  {trackingError}
                </p>
              ) : null}

              {tracking ? (
                <div className="mt-6 pt-4 border-t border-border space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Carrier details</p>
                  {tracking.awb ? (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Tracking number</span>
                      <span className="ml-2 font-semibold text-foreground tabular-nums">{tracking.awb}</span>
                    </p>
                  ) : null}
                  <p className="text-sm">
                    <span className="text-muted-foreground">Carrier</span>
                    <span className="ml-2 font-medium text-foreground">{tracking.shippingMethodLabel}</span>
                  </p>
                  {tracking.orderDate ? (
                    <p className="text-xs text-muted-foreground">Order date (tracking): {tracking.orderDate}</p>
                  ) : null}
                  {tracking.events.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-secondary/40 text-left">
                            <th className="px-3 py-2 font-semibold text-foreground">Location</th>
                            <th className="px-3 py-2 font-semibold text-foreground">Date</th>
                            <th className="px-3 py-2 font-semibold text-foreground">Time</th>
                            <th className="px-3 py-2 font-semibold text-foreground">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tracking.events.map((ev, i) => (
                            <tr key={`${ev.date}-${i}`} className="border-b border-border last:border-0">
                              <td className="px-3 py-2 text-muted-foreground">{ev.location}</td>
                              <td className="px-3 py-2 text-muted-foreground">{ev.date}</td>
                              <td className="px-3 py-2 text-muted-foreground">{ev.time}</td>
                              <td className="px-3 py-2 text-foreground">{ev.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                </div>
              ) : !trackingError ? (
                <p className="text-xs text-muted-foreground mt-4 pt-4 border-t border-border">
                  Carrier tracking details will appear here when available.
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 md:p-5 md:col-span-2">
              <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Items ({order.items.length})
              </h2>
              <div className="divide-y divide-border">
                {order.items.map((item, idx) => (
                  <div key={`${item.sku}-${idx}`} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/50">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-snug">{item.name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">SKU: {item.sku || "—"}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Qty: {item.qty}</span>
                        <span className="text-sm font-bold text-foreground">
                          &#x20C1; {(item.price * item.qty).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Delivery Address
                </h2>
                <div className="text-sm space-y-0.5">
                  <p className="font-semibold text-foreground">{order.shipName}</p>
                  <p className="text-muted-foreground">{order.shipPhone}</p>
                  <p className="text-muted-foreground">{order.shipLine1 || "—"}</p>
                  <p className="text-muted-foreground">{order.shipLine2 || "—"}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Payment Summary
                </h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>&#x20C1; {order.subtotal.toLocaleString()}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>- &#x20C1; {order.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span className={order.shipping <= 0 ? "text-green-600" : ""}>
                      {order.shipping <= 0 ? "FREE" : `\u20C1\u202F${order.shipping.toLocaleString()}`}
                    </span>
                  </div>
                  {order.tax > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tax</span>
                      <span>&#x20C1; {order.tax.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground">
                    <span>Total</span>
                    <span>&#x20C1; {order.grandTotal.toLocaleString()}</span>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{order.paymentMethod}</span>
                    <span className="text-green-600 font-medium">Paid</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <h2 className="text-sm font-bold text-foreground mb-3">Need help?</h2>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" style={{ minHeight: 0 }} className="h-9 gap-2 rounded-xl text-sm" asChild>
                  <a href="tel:+966800123456">
                    <PhoneCall className="h-4 w-4" />
                    Contact Support
                  </a>
                </Button>
                <Button variant="outline" style={{ minHeight: 0 }} className="h-9 gap-2 rounded-xl text-sm" disabled>
                  <Star className="h-4 w-4" />
                  Write a Review
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
