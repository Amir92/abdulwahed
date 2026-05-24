"use client";

import Image from "next/image";
import { ShoppingBag, Heart, MapPin, ChevronRight, Package, Gift, CheckCircle2, Clock, Truck, XCircle } from "lucide-react";

import { AccountSidebarNav, accountSidebarMenuSections } from "@/components/account/account-sidebar-nav";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import type { AccountCustomerView, OrderListItemView } from "@/lib/customer/account-mappers";

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  delivered: { label: "Delivered", color: "text-green-600 bg-green-50", icon: CheckCircle2 },
  processing: { label: "Processing", color: "text-blue-600 bg-blue-50", icon: Clock },
  shipped: { label: "Shipped", color: "text-amber-600 bg-amber-50", icon: Truck },
  cancelled: { label: "Cancelled", color: "text-red-500 bg-red-50", icon: XCircle },
};

export type AccountDashboardClientProps = {
  customer: AccountCustomerView | null;
  orders: OrderListItemView[];
  ordersError: string | null;
};

export function AccountDashboardClient({ customer, orders, ordersError }: AccountDashboardClientProps) {
  const firstName = customer?.fullName?.split(/\s+/)[0] ?? "there";
  const orderCount = orders.length;
  const recentOrders = orders.slice(0, 3);
  const placeholderThumb = "/placeholder.svg";

  const stats = [
    { label: "Orders", value: String(orderCount), icon: ShoppingBag, href: "/account/orders" },
    { label: "Wishlist", value: "—", icon: Heart, href: "/account/wishlist" },
    { label: "Addresses", value: "—", icon: MapPin, href: "/account/addresses" },
    { label: "Points", value: "—", icon: Gift, href: "#" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">My Account</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Welcome back, {firstName}</p>
        </div>

        {ordersError ? (
          <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {ordersError}
          </p>
        ) : null}

        <div className="flex gap-6 items-start">
          <AccountSidebarNav activeLabel="Overview" customer={customer} />

          <div className="flex-1 min-w-0 space-y-4">
            <div className="lg:hidden rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-brand-gradient flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-bold text-white">
                    {(customer?.fullName ?? "?")
                      .split(/\s+/)
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground truncate">{customer?.fullName ?? "My account"}</p>
                  <p className="text-xs text-muted-foreground truncate">{customer?.email ?? ""}</p>
                </div>
                <a href="/account/profile">
                  <Button variant="outline" style={{ minHeight: 0 }} className="h-8 px-3 text-xs rounded-lg">
                    Edit
                  </Button>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {stats.map((stat) => (
                <a
                  key={stat.label}
                  href={stat.href}
                  className="group flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card p-3 text-center transition-all hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-lg font-bold text-foreground leading-none">{stat.value}</p>
                  <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                </a>
              ))}
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h2 className="font-bold text-foreground">Recent Orders</h2>
                <a href="/account/orders" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  View all <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="divide-y divide-border">
                {recentOrders.length === 0 ? (
                  <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No orders yet.{" "}
                    <a href="/" className="font-medium text-primary hover:underline">
                      Start shopping
                    </a>
                  </div>
                ) : (
                  recentOrders.map((order) => {
                    const status = statusConfig[order.statusUi] ?? statusConfig.processing;
                    const StatusIcon = status.icon;
                    const thumb = order.items[0]?.image ?? placeholderThumb;
                    return (
                      <a
                        key={order.entityId}
                        href={`/account/orders/${order.entityId}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors"
                      >
                        <div className="h-12 w-12 rounded-xl overflow-hidden bg-secondary flex-shrink-0 relative">
                          <Image src={thumb} alt="" width={48} height={48} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">{order.displayId}</p>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${status.color}`}
                            >
                              <StatusIcon className="h-2.5 w-2.5" />
                              {status.label}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {order.dateLabel} · {order.items.length} {order.items.length === 1 ? "item" : "items"}
                          </p>
                          <p className="text-xs font-bold text-foreground mt-0.5">
                            &#x20C1; {order.total.toLocaleString()}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      </a>
                    );
                  })
                )}
              </div>
            </div>

            <div className="lg:hidden space-y-4">
              {accountSidebarMenuSections.map((section) => (
                <div key={section.title} className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="px-4 pt-3 pb-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
                  </div>
                  <div className="divide-y divide-border">
                    {section.items.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-secondary/50 transition-colors"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary flex-shrink-0">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="flex-1 font-medium">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
              <SignOutButton className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors" />
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
