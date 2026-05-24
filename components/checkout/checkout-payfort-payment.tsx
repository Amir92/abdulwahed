"use client";

import { useState, useTransition } from "react";

import {
  startPayfortNewCardAction,
  startPayfortVaultAction,
} from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import type { SavedCardOption } from "@/lib/checkout/map-checkout-data";
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect";
import {
  buildPayfortNewCardFields,
  submitPayfortForm,
  type PayfortCardInput,
} from "@/lib/checkout/payfort-form";
import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";
import { CreditCard, Lock } from "lucide-react";

type CheckoutPayfortPaymentProps = {
  paymentMethodCode: string;
  savedCards?: SavedCardOption[];
  disabled?: boolean;
};

function formatCard(val: string) {
  return val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function parseExpiry(expiry: string): { month: string; year: string } {
  const [mm, yy] = expiry.split("/");
  const month = (mm ?? "").replace(/\D/g, "").slice(0, 2);
  let year = (yy ?? "").replace(/\D/g, "");
  if (year.length === 2) year = `20${year}`;
  return { month, year };
}

export function CheckoutPayfortPayment({
  paymentMethodCode,
  savedCards = [],
  disabled,
}: CheckoutPayfortPaymentProps) {
  const [mode, setMode] = useState<"saved" | "new">(
    savedCards.length > 0 ? "saved" : "new"
  );
  const [selectedCard, setSelectedCard] = useState(0);
  const [cvv, setCvv] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const handleAuthRedirect = useAuthActionRedirect();

  const formatExpiryInput = (val: string) => {
    const d = val.replace(/\D/g, "").slice(0, 4);
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const newCardComplete =
    cardNumber.replace(/\s/g, "").length >= 15 &&
    cardName.trim().length > 0 &&
    cardExpiry.length >= 4 &&
    cardCvc.length >= 3;

  const handlePayWithNewCard = () => {
    setError(null);
    const { month, year } = parseExpiry(cardExpiry);
    const card: PayfortCardInput = {
      cardHolderName: cardName,
      cardNumber: cardNumber.replace(/\s/g, ""),
      expirationMonth: month,
      expirationYear: year,
      ccv: cardCvc,
    };

    startTransition(async () => {
      const result = await startPayfortNewCardAction(paymentMethodCode);
      if (!result.ok) {
        if (handleAuthRedirect(result)) return;
        setError("message" in result ? (result.message ?? result.code) : result.code);
        return;
      }
      if (!isValidPaymentGatewayUrl(result.actionUrl)) {
        setError(
          `Payment gateway URL is invalid (${result.actionUrl || "empty"}). Check Payfort API / NEXT_PUBLIC_PAYFORT_FORM_URL.`
        );
        return;
      }

      try {
        const fields = buildPayfortNewCardFields(result.signedParams, card);
        submitPayfortForm(result.actionUrl, fields);
      } catch {
        setError("Could not open Payfort checkout.");
      }
    });
  };

  const handlePayWithSavedCard = () => {
    setError(null);
    const card = savedCards[selectedCard];
    if (!card) return;

    startTransition(async () => {
      const result = await startPayfortVaultAction({
        cvv,
        publicHash: card.publicHash,
      });
      if (!result.ok) {
        if (handleAuthRedirect(result)) return;
        setError("message" in result ? (result.message ?? result.code) : result.code);
        return;
      }
      if (!isValidPaymentGatewayUrl(result.redirect.actionUrl)) {
        setError("Payment gateway URL is invalid. Check API configuration.");
        return;
      }

      try {
        submitPayfortForm(result.redirect.actionUrl, result.redirect.fields);
      } catch {
        setError("Could not open Payfort checkout.");
      }
    });
  };

  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-4">
      {savedCards.length > 0 ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode("saved")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "saved"
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground"
            }`}
          >
            Saved cards
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode("new")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "new"
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground"
            }`}
          >
            New card
          </button>
        </div>
      ) : null}

      {mode === "saved" && savedCards.length > 0 ? (
        <div className="space-y-3">
          {savedCards.map((card, idx) => (
            <label
              key={card.publicHash}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-colors ${
                selectedCard === idx ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <input
                type="radio"
                name="saved-card"
                checked={selectedCard === idx}
                onChange={() => setSelectedCard(idx)}
                className="accent-primary"
              />
              <CreditCard className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {card.type.toUpperCase()} ···· {card.maskedCC}
                </p>
                <p className="text-xs text-muted-foreground">Expires {card.expirationDate}</p>
              </div>
            </label>
          ))}

          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">CVV</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={3}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
              placeholder="•••"
              disabled={disabled || pending}
              className="w-24 rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <Button
            type="button"
            disabled={disabled || pending || cvv.length !== 3}
            onClick={handlePayWithSavedCard}
            className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold"
          >
            <Lock className="h-4 w-4 mr-2" />
            {pending ? "Redirecting to Payfort…" : "Pay with saved card"}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Card Number</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCard(e.target.value))}
              disabled={disabled || pending}
              className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Cardholder Name</label>
            <input
              type="text"
              placeholder="Name as on card"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              disabled={disabled || pending}
              className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">Expiry</label>
              <input
                type="text"
                placeholder="MM/YY"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                disabled={disabled || pending}
                className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">CVV</label>
              <input
                type="password"
                placeholder="•••"
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                disabled={disabled || pending}
                className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <Button
            type="button"
            disabled={disabled || pending || !newCardComplete}
            onClick={handlePayWithNewCard}
            className="w-full h-11 rounded-xl bg-brand-gradient text-white font-bold"
          >
            <Lock className="h-4 w-4 mr-2" />
            {pending ? "Redirecting to Payfort…" : "Pay with card"}
          </Button>
        </div>
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3 text-green-600" />
        You will be redirected to Payfort to complete payment securely.
      </p>
    </div>
  );
}