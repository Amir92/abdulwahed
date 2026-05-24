"use client";

import { useState, useTransition } from "react";

import { startTamaraPaymentAction } from "@/app/actions/checkout";
import { useAuthActionRedirect } from "@/components/checkout/use-auth-action-redirect";
import { Button } from "@/components/ui/button";
import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";
import { Lock } from "lucide-react";

type CheckoutTamaraPaymentProps = {
  paymentMethodCode: string;
  disabled?: boolean;
};

export function CheckoutTamaraPayment({
  paymentMethodCode,
  disabled,
}: CheckoutTamaraPaymentProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startPayment] = useTransition();
  const handleAuthRedirect = useAuthActionRedirect();

  const handleConfirm = () => {
    setError(null);
    startPayment(async () => {
      const result = await startTamaraPaymentAction(paymentMethodCode);
      if (handleAuthRedirect(result)) return;
      if (!result.ok) {
        setError(result.message ?? "Could not start Tamara payment");
        return;
      }
      if (!isValidPaymentGatewayUrl(result.redirectUrl)) {
        setError("Tamara checkout URL is invalid.");
        return;
      }
      window.location.assign(result.redirectUrl);
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#2e3192]/20 bg-[#2e3192]/5 p-4">
      <p className="text-sm font-semibold text-foreground">Split in 3 with Tamara</p>
      <p className="text-xs text-muted-foreground">
        You will be redirected to Tamara to complete your installment plan. Your order is created
        first; payment is confirmed on Tamara&apos;s site.
      </p>

      <Button
        type="button"
        disabled={disabled || pending}
        onClick={handleConfirm}
        className="w-full h-11 rounded-xl bg-[#2e3192] hover:bg-[#252a7a] text-white font-bold"
      >
        <Lock className="h-4 w-4 mr-2" />
        {pending ? "Redirecting to Tamara…" : "Confirm order with Tamara"}
      </Button>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3 text-green-600" />
        Pay in 3 interest-free installments on Tamara&apos;s secure checkout.
      </p>
    </div>
  );
}
