"use client";

import { useState, useTransition } from "react";
import { ShoppingCart, Loader2, Check } from "lucide-react";

import { addToCartAction } from "@/app/actions/cart";
import { Button } from "@/components/ui/button";

type AddToCartButtonProps = {
  sku: string;
  qty?: number;
  className?: string;
  children?: React.ReactNode;
};

export function AddToCartButton({ sku, qty = 1, className, children }: AddToCartButtonProps) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClick = () => {
    setFeedback("idle");
    setErrorMessage(null);
    startTransition(async () => {
      const result = await addToCartAction(sku, qty);
      if (result.ok) {
        setFeedback("success");
        setTimeout(() => setFeedback("idle"), 2500);
        return;
      }
      setFeedback("error");
      setErrorMessage(result.code);
    });
  };

  return (
    <div className="space-y-1">
      <Button
        type="button"
        className={className}
        disabled={pending || !sku}
        onClick={handleClick}
      >
        {pending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : feedback === "success" ? (
          <Check className="mr-2 h-4 w-4" />
        ) : (
          <ShoppingCart className="mr-2 h-4 w-4" />
        )}
        {children ??
          (feedback === "success" ? "Added" : pending ? "Adding…" : "Add to cart")}
      </Button>
      {feedback === "error" && errorMessage ? (
        <p className="text-xs text-destructive">{errorMessage}</p>
      ) : null}
    </div>
  );
}
