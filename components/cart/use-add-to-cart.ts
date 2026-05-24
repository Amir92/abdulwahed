"use client";

import { useCallback, useState, useTransition } from "react";

import { addToCartAction } from "@/app/actions/cart";
import { useCartSession } from "@/components/cart/cart-session-provider";

export function useAddToCart(sku: string) {
  const { setCartCount, refreshCartCount } = useCartSession();
  const [qty, setQty] = useState(1);
  const [pending, startTransition] = useTransition();
  const [addedToCart, setAddedToCart] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addToCart = useCallback(
    (quantity?: number) => {
      const amount = quantity ?? qty;
      if (!sku) return;
      setError(null);
      startTransition(async () => {
        const result = await addToCartAction(sku, amount);
        if (result.ok) {
          setAddedToCart(true);
          if (result.itemCount != null) {
            setCartCount(result.itemCount);
          } else {
            refreshCartCount();
          }
          setTimeout(() => setAddedToCart(false), 2000);
          return;
        }
        setError(result.code);
      });
    },
    [sku, qty, setCartCount, refreshCartCount]
  );

  return { qty, setQty, pending, addedToCart, error, addToCart };
}
