"use client";

import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  ChevronRight,
  Shield,
  Pencil,
  RotateCcw,
  Star,
  LayoutDashboard,
} from "lucide-react";

import { Link } from "@/i18n/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ACCOUNT_UI_SHOW_RETURNS } from "@/lib/account/account-ui-flags";
import type { AccountCustomerView } from "@/lib/customer/account-mappers";

export const accountSidebarMenuSections = [
  {
    title: "My Orders",
    items: [
      { label: "Overview", icon: LayoutDashboard, href: "/account", badge: null as string | null },
      { label: "Order History", icon: ShoppingBag, href: "/account/orders", badge: null as string | null },
      ...(ACCOUNT_UI_SHOW_RETURNS
        ? [{ label: "Returns & Refunds", icon: RotateCcw, href: "/account/returns", badge: null as string | null }]
        : []),
      { label: "Reviews", icon: Star, href: "#", badge: "Soon" as string | null },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile & Settings", icon: User, href: "/account/profile", badge: null as string | null },
      { label: "Saved Addresses", icon: MapPin, href: "/account/addresses", badge: null as string | null },
      { label: "Payment Methods", icon: CreditCard, href: "/account/payment", badge: null as string | null },
      { label: "Wishlist", icon: Heart, href: "/account/wishlist", badge: null as string | null },
    ],
  },
  {
    title: "Preferences",
    items: [
      { label: "Notifications", icon: Bell, href: "#", badge: null as string | null },
      { label: "Security", icon: Shield, href: "#", badge: null as string | null },
    ],
  },
];

export type AccountSidebarNavProps = {
  customer: AccountCustomerView | null;
  /** Match `item.label` for the current page, e.g. `Order History` or `Profile & Settings`. */
  activeLabel: string;
};

/** Same structure as `/account/profile` — use on all account pages for consistent left nav. */
export function AccountSidebarNav({ customer, activeLabel }: AccountSidebarNavProps) {
  const initials = customer?.fullName
    ? customer.fullName
        .split(/\s+/)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";
  const name = customer?.fullName ?? "My account";
  const email = customer?.email ?? "";

  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      <div className="rounded-2xl border border-border bg-card p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 rounded-full bg-brand-gradient flex items-center justify-center flex-shrink-0">
            <span className="text-xl font-bold text-white">{initials}</span>
            <Link
              href="/account/profile"
              className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-card border border-border"
              aria-label="Edit profile"
            >
              <Pencil className="h-2.5 w-2.5 text-muted-foreground" />
            </Link>
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-foreground truncate">{name}</p>
            <p className="text-xs text-muted-foreground truncate">{email || "\u00A0"}</p>
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {accountSidebarMenuSections.map((section, si) => (
          <div key={section.title}>
            {si > 0 && <div className="h-px bg-border" />}
            <div className="px-3 pt-3 pb-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{section.title}</p>
            </div>
            {section.items.map((item) => {
              const isActive = activeLabel === item.label;
              return item.href === "#" ? (
                <span
                  key={`${section.title}-${item.label}`}
                  className={`flex cursor-not-allowed items-center gap-3 px-3 py-2.5 text-sm opacity-60 ${
                    isActive ? "bg-primary/5 text-primary font-semibold" : "text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="text-[10px] font-semibold text-muted-foreground">{item.badge}</span>
                  ) : null}
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </span>
              ) : (
                <Link
                  key={`${section.title}-${item.label}`}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors hover:bg-secondary ${
                    isActive ? "bg-primary/5 text-primary font-semibold" : "text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="text-[10px] font-semibold text-muted-foreground">{item.badge}</span>
                  ) : null}
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        ))}
        <div className="h-px bg-border" />
        <SignOutButton className="flex w-full items-center gap-3 px-3 py-3 text-sm text-destructive hover:bg-destructive/5 transition-colors" />
      </div>
    </aside>
  );
}
