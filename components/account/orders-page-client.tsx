"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Search,
  SlidersHorizontal,
  Package,
  ChevronDown,
} from "lucide-react";

import { AccountSidebarNav } from "@/components/account/account-sidebar-nav";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import type { AccountCustomerView, OrderListItemView } from "@/lib/customer/account-mappers";
import { ACCOUNT_UI_SHOW_RETURNS } from "@/lib/account/account-ui-flags";

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  delivered: { label: "Delivered", color: "text-green-700", bg: "bg-green-50 border-green-200", icon: CheckCircle2 },
  processing: { label: "Processing", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: Clock },
  shipped: { label: "Shipped", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: Truck },
  cancelled: { label: "Cancelled", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: XCircle },
};

const filterTabs = ["All", "Processing", "Shipped", "Delivered", "Cancelled"];

function OrderCard({ order }: { order: OrderListItemView }) {
  const status = statusConfig[order.statusUi] ?? statusConfig.processing;
  const StatusIcon = status.icon;
  const firstItem = order.items[0];
  const fallbackImg = firstItem?.image || "/placeholder.svg";

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 hover:shadow-md transition-all">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/30">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <p className="text-xs text-muted-foreground">Order</p>
            <p className="text-sm font-bold text-foreground">{order.displayId}</p>
          </div>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="text-sm font-medium text-foreground">{order.dateLabel}</p>
          </div>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-sm font-bold text-foreground">&#x20C1; {order.total.toLocaleString()}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${status.color} ${status.bg}`}
        >
          <StatusIcon className="h-3 w-3" />
          {status.label}
        </span>
      </div>

      <div className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {order.items.length === 0 ? (
              <div className="h-12 w-12 rounded-xl border-2 border-card bg-secondary flex items-center justify-center flex-shrink-0">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
            ) : (
              order.items.slice(0, 3).map((item, i) => (
                <div
                  key={`${item.name}-${i}`}
                  className="h-12 w-12 rounded-xl border-2 border-card bg-secondary overflow-hidden flex-shrink-0 relative"
                >
                  <Image src={item.image} alt={item.name} width={48} height={48} className="h-full w-full object-cover" />
                </div>
              ))
            )}
            {order.items.length > 3 && (
              <div className="h-12 w-12 rounded-xl border-2 border-card bg-secondary flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-muted-foreground">+{order.items.length - 3}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {firstItem?.name ?? "Order items"}
            </p>
            {order.items.length > 1 && (
              <p className="text-xs text-muted-foreground">
                +{order.items.length - 1} more item{order.items.length > 2 ? "s" : ""}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-secondary/20">
        <Button
          asChild
          variant="outline"
          style={{ minHeight: 0 }}
          className="h-8 flex-1 rounded-xl text-xs font-semibold border-border hover:border-primary/40"
        >
          <a href={`/account/orders/${order.entityId}`}>
            <Package className="h-3.5 w-3.5 mr-1.5" />
            View Details
          </a>
        </Button>
        {ACCOUNT_UI_SHOW_RETURNS && order.statusUi === "delivered" && (
          <Button
            asChild
            variant="outline"
            style={{ minHeight: 0 }}
            className="h-8 flex-1 rounded-xl text-xs font-semibold border-border hover:border-primary/40"
          >
            <a href="/account/returns">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Return / Refund
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

export type OrdersPageClientProps = {
  customer: AccountCustomerView | null;
  orders: OrderListItemView[];
  ordersError: string | null;
};

export function OrdersPageClient({ customer, orders: initialOrders, ordersError }: OrdersPageClientProps) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState("Newest First");

  const sortOptions = ["Newest First", "Oldest First", "Highest Amount", "Lowest Amount"];

  const filtered = initialOrders
    .filter((o) => {
      const matchFilter =
        activeFilter === "All" || o.statusUi === activeFilter.toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchSearch =
        searchQuery === "" ||
        o.displayId.toLowerCase().includes(q) ||
        o.entityId.includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q));
      return matchFilter && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "Newest First") {
        const ta = a.dateIso ? new Date(a.dateIso).getTime() : 0;
        const tb = b.dateIso ? new Date(b.dateIso).getTime() : 0;
        return tb - ta;
      }
      if (sortBy === "Oldest First") {
        const ta = a.dateIso ? new Date(a.dateIso).getTime() : 0;
        const tb = b.dateIso ? new Date(b.dateIso).getTime() : 0;
        return ta - tb;
      }
      if (sortBy === "Highest Amount") return b.total - a.total;
      if (sortBy === "Lowest Amount") return a.total - b.total;
      return 0;
    });

  return (
    <div className="min-h-screen bg-background">
      <HeaderV2 />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-16">
        <div className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <a href="/account" className="hover:text-primary transition-colors">
            My Account
          </a>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Order History</span>
        </div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Order History</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {initialOrders.length} order{initialOrders.length === 1 ? "" : "s"} placed
            </p>
          </div>
        </div>

        <div className="flex gap-6 items-start">
          <AccountSidebarNav activeLabel="Order History" customer={customer} />

          <div className="flex-1 min-w-0 space-y-4">
            {ordersError ? (
              <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {ordersError}
              </p>
            ) : null}

            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by order ID or product..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ minHeight: 0, height: "40px" }}
                  className="w-full rounded-xl border border-border bg-card pl-9 pr-4 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSortOpen(!sortOpen)}
                  style={{ minHeight: 0 }}
                  className="flex items-center gap-2 h-10 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground hover:border-primary/40 transition-colors"
                >
                  <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                  <span className="hidden sm:inline">{sortBy}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
                {sortOpen && (
                  <div className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl border border-border bg-card shadow-xl p-1">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSortBy(opt);
                          setSortOpen(false);
                        }}
                        style={{ minHeight: 0 }}
                        className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors text-left ${
                          sortBy === opt
                            ? "bg-primary/10 text-primary font-semibold"
                            : "hover:bg-secondary text-foreground"
                        }`}
                      >
                        {sortBy === opt && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              {filterTabs.map((tab) => {
                const count =
                  tab === "All"
                    ? initialOrders.length
                    : initialOrders.filter((o) => o.statusUi === tab.toLowerCase()).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    style={{ minHeight: 0 }}
                    className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                      activeFilter === tab
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {tab}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        activeFilter === tab ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                  <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground">No orders found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {initialOrders.length === 0
                    ? "When you shop with us, your orders will show up here."
                    : "Try adjusting your search or filter."}
                </p>
                <Button
                  asChild
                  style={{ minHeight: 0 }}
                  className="mt-4 h-9 rounded-xl bg-brand-gradient text-white text-xs"
                >
                  <a href="/">Continue Shopping</a>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((order) => (
                  <OrderCard key={order.entityId} order={order} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
