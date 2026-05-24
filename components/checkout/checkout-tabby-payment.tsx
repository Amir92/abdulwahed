"use client";

import { useState, useTransition } from "react";
import { startTabbyPaymentAction } from "@/app/actions/checkout";
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect";
import { Button } from "@/components/ui/button";
import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";
import { Lock } from "lucide-react";

type CheckoutTabbyPaymentProps = {
  disabled?: boolean;
};

export function CheckoutTabbyPayment({ disabled }: CheckoutTabbyPaymentProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startPayment] = useTransition();
  const handleAuthRedirect = useAuthActionRedirect();

  const handleConfirm = () => {
    setError(null);
    startPayment(async () => {
      const result = await startTabbyPaymentAction();
      if (handleAuthRedirect(result)) return;
      if (!result.ok) {
        setError(result.message ?? "Could not start Tabby payment");
        return;
      }
      if (!isValidPaymentGatewayUrl(result.redirectUrl)) {
        setError("Tabby checkout URL is invalid.");
        return;
      }
      window.location.assign(result.redirectUrl);
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#3ebeb0]/30 bg-[#3ebeb0]/5 p-4">
      <p className="text-sm font-semibold text-foreground">Pay in 4 with Tabby</p>
      <p className="text-xs text-muted-foreground">
        You will be redirected to Tabby to complete your installment plan. Your order is created
        first; payment is confirmed on Tabby&apos;s site.
      </p>

      <Button
        type="button"
        disabled={disabled || pending}
        onClick={handleConfirm}
        className="w-full h-11 rounded-xl bg-[#3ebeb0] hover:bg-[#35a89c] text-white font-bold"
      >
        <Lock className="h-4 w-4 mr-2" />
        {pending ? "Redirecting to Tabby…" : "Confirm order with Tabby"}
      </Button>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3 text-green-600" />
        Split into 4 interest-free payments on Tabby&apos;s secure checkout.
      </p>
    </div>
  );
}
