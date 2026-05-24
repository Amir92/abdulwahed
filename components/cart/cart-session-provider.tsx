"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { getCartBadgeAction } from "@/app/actions/cart";
import type { CustomerProfileCookie } from "@/lib/session/read-customer-profile";

type CartSessionContextValue = {
  cartCount: number;
  customer: CustomerProfileCookie | null;
  isLoggedIn: boolean;
  refreshCartCount: () => void;
  setCartCount: (count: number) => void;
};

const CartSessionContext = createContext<CartSessionContextValue | null>(null);

type CartSessionProviderProps = {
  children: ReactNode;
  initialCartCount: number;
  customer: CustomerProfileCookie | null;
};

export function CartSessionProvider({
  children,
  initialCartCount,
  customer: initialCustomer,
}: CartSessionProviderProps) {
  const [cartCount, setCartCountState] = useState(initialCartCount);
  const [customer, setCustomer] = useState(initialCustomer);
  const [, startTransition] = useTransition();
  const clientCartOverrideUntil = useRef(0);

  const setCartCount = useCallback((count: number) => {
    clientCartOverrideUntil.current = Date.now() + 3000;
    setCartCountState(count);
  }, []);

  useEffect(() => {
    if (Date.now() < clientCartOverrideUntil.current) return;
    setCartCountState(initialCartCount);
    setCustomer(initialCustomer);
  }, [initialCartCount, initialCustomer]);

  const refreshCartCount = useCallback(() => {
    startTransition(async () => {
      const { count } = await getCartBadgeAction();
      clientCartOverrideUntil.current = Date.now() + 3000;
      setCartCountState(count);
    });
  }, []);

  const value = useMemo(
    () => ({
      cartCount,
      customer,
      isLoggedIn: Boolean(customer?.id),
      refreshCartCount,
      setCartCount,
    }),
    [cartCount, customer, refreshCartCount, setCartCount]
  );

  return <CartSessionContext.Provider value={value}>{children}</CartSessionContext.Provider>;
}

export function useCartSession(): CartSessionContextValue {
  const ctx = useContext(CartSessionContext);
  if (!ctx) {
    return {
      cartCount: 0,
      customer: null,
      isLoggedIn: false,
      refreshCartCount: () => {},
      setCartCount: () => {},
    };
  }
  return ctx;
}
