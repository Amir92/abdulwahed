"use client";

import { useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";

import { startBaseetaPaymentAction } from "@/app/actions/checkout";
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect";
import { Button } from "@/components/ui/button";
import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";
import {
  buildPayfortNewCardFields,
  submitPayfortForm,
  type PayfortCardInput,
} from "@/lib/checkout/payfort-form";
import { Lock } from "lucide-react";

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

type CheckoutBaseetaPaymentProps = {
  disabled?: boolean;
};

/** Legacy `checkout/payments/baseeta` — new card only, Payfort redirect, Baseeta branding. */
export function CheckoutBaseetaPayment({ disabled }: CheckoutBaseetaPaymentProps) {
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

  const handlePay = () => {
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
      const result = await startBaseetaPaymentAction();
      if (!result.ok) {
        if (handleAuthRedirect(result)) return;
        setError("message" in result ? (result.message ?? result.code) : result.code);
        return;
      }
      if (!isValidPaymentGatewayUrl(result.actionUrl)) {
        setError("Payment gateway URL is invalid. Check API configuration.");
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

  return (
    <div className="rounded-xl border-2 border-transparent p-[1px] bg-gradient-to-r from-[#6bc0bd] via-[#70c4b0] to-[#8fd9a8]">
      <div className="rounded-[11px] bg-card p-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-foreground">Pay with Baseeta</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Split your purchase into easy installments. Enter your card below — you will complete
              payment securely via Payfort.
            </p>
          </div>
          <span className="flex-shrink-0 rounded-lg bg-gradient-to-br from-[#6bc0bd] to-[#5aaf9e] px-2.5 py-1 text-xs font-bold text-white">
            baseeta
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">
              Card Number
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCard(e.target.value))}
              disabled={disabled || pending}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-[#6bc0bd]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">
              Cardholder Name
            </label>
            <input
              type="text"
              placeholder="Name as on card"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              disabled={disabled || pending}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-[#6bc0bd]"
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
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-[#6bc0bd]"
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
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-[#6bc0bd]"
              />
            </div>
          </div>

          <Button
            type="button"
            disabled={disabled || pending || !newCardComplete}
            onClick={handlePay}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#6bc0bd] to-[#5aaf9e] hover:opacity-90 text-white font-bold"
          >
            <Lock className="h-4 w-4 mr-2" />
            {pending ? "Redirecting…" : "Pay with Baseeta"}
          </Button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <p className="text-xs text-muted-foreground">
          <Link href="/baseeta" className="text-[#5aaf9e] font-semibold hover:underline">
            Learn more about Baseeta
          </Link>
          {" · "}
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3 text-green-600" />
            Secured by Payfort
          </span>
        </p>
      </div>
    </div>
  );
}
