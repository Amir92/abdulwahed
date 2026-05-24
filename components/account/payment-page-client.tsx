"use client";

import type { AccountCustomerView } from "@/lib/customer/account-mappers";
import type { AccountPaymentCardView } from "@/lib/account/account-payment-cards";
import { AccountSidebarNav } from "@/components/account/account-sidebar-nav";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CreditCard, Lock, Star } from "lucide-react";

const networkLabel: Record<AccountPaymentCardView["network"], string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  mada: "Mada",
  amex: "Amex",
};

const networkColor: Record<AccountPaymentCardView["network"], string> = {
  visa: "bg-blue-600",
  mastercard: "bg-orange-500",
  mada: "bg-green-700",
  amex: "bg-slate-700",
};

function CardVisual({ card }: { card: AccountPaymentCardView }) {
  return (
    <div
      className={`relative h-36 w-full max-w-xs rounded-2xl p-4 text-white shadow-lg overflow-hidden ${networkColor[card.network]}`}
    >
      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <span className="text-xs font-semibold opacity-80 uppercase tracking-wider">{networkLabel[card.network]}</span>
          {card.isDefault ? (
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              <Star className="h-2.5 w-2.5 fill-current" /> Default
            </span>
          ) : null}
        </div>
        <div>
          <p className="mb-1 font-mono text-base tracking-[0.2em]">•••• •••• •••• {card.last4}</p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[9px] opacity-70 uppercase">Card</p>
              <p className="text-xs font-semibold">{card.holderLabel}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] opacity-70 uppercase">Expires</p>
              <p className="text-xs font-semibold">{card.expiryLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export type PaymentPageClientProps = {
  customer: AccountCustomerView | null;
  savedCards: AccountPaymentCardView[];
  savedCardsError: string | null;
  savedCardsInfo: string | null;
};

export function PaymentPageClient({ customer, savedCards, savedCardsError, savedCardsInfo }: PaymentPageClientProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <HeaderV2 />

      <main className="flex-1 py-6 md:py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex gap-6">
            <AccountSidebarNav customer={customer} activeLabel="Payment Methods" />

            <div className="flex-1 min-w-0 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-foreground">Payment Methods</h1>
                  <p className="text-sm text-muted-foreground mt-0.5">Saved cards from your Payfort wallet</p>
                </div>
                <Button
                  asChild
                  className="h-9 rounded-xl bg-brand-gradient text-white text-sm font-semibold hover:opacity-90"
                >
                  <Link href="/checkout">Add card at checkout</Link>
                </Button>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
                <Lock className="h-4 w-4 text-green-600 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  New cards are added when you pay on checkout and choose to save the card. Removal or default changes may be
                  available from Payfort / your bank — this page is read-only.
                </p>
              </div>

              {savedCardsInfo ? (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
                  {savedCardsInfo}
                </p>
              ) : null}

              {savedCardsError ? (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {savedCardsError}
                </p>
              ) : null}

              {savedCards.length === 0 && !savedCardsError && !savedCardsInfo ? (
                <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-base font-semibold text-foreground">No saved cards yet</p>
                  <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                    Complete a purchase with card payment and opt in to save your card — it will show here on your next visit.
                  </p>
                  <Button asChild className="mt-4 rounded-xl bg-brand-gradient text-white font-semibold hover:opacity-90">
                    <Link href="/checkout">Go to checkout</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedCards.map((card) => (
                    <div
                      key={card.id}
                      className={`rounded-2xl border bg-card p-4 transition-all ${
                        card.isDefault ? "border-primary/40 bg-primary/5" : "border-border"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <CardVisual card={card} />
                        <p className="text-xs text-muted-foreground sm:ml-auto sm:max-w-xs sm:text-right">
                          Token references your saved payment method securely. Pay with this card from checkout.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-3">Accepted payment networks</p>
                <div className="flex flex-wrap gap-3 items-center">
                  {(["visa", "mastercard", "mada", "amex"] as const).map((n) => (
                    <div
                      key={n}
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white ${networkColor[n]}`}
                    >
                      {networkLabel[n]}
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    <Image src="/images/apple-pay.png" alt="Apple Pay" width={40} height={16} className="h-4 object-contain" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    Tabby
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                    Tamara
                  </div>
                </div>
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
