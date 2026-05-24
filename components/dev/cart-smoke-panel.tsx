"use client";

import { useState, useTransition } from "react";

import {
  addToCartAction,
  createGuestCartAction,
  getCartAction,
} from "@/app/actions/cart";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CartSmokePanelProps = {
  initialQuote: string | null;
};

export function CartSmokePanel({ initialQuote }: CartSmokePanelProps) {
  const [sku, setSku] = useState("");
  const [qty, setQty] = useState(1);
  const [quote, setQuote] = useState(initialQuote);
  const [log, setLog] = useState<string>("");
  const [pending, startTransition] = useTransition();

  const appendLog = (line: string) => {
    setLog((prev) => `${new Date().toLocaleTimeString()} — ${line}\n${prev}`);
  };

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Guest cart flow (logged out, no <code>mage</code>): create quote, add item, fetch cart.
        Use a real SKU from the catalog.
      </p>

      <ul className="list-inside list-disc text-sm">
        <li>
          <code>quote</code> cookie: <strong>{quote ?? "absent"}</strong>
        </li>
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await createGuestCartAction();
              appendLog(JSON.stringify(res));
              if (res.ok) setQuote(res.quoteId);
            })
          }
        >
          1. Create guest cart
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await getCartAction();
              appendLog(JSON.stringify(res, null, 2).slice(0, 4000));
              if (res.ok) setQuote(res.quoteId);
            })
          }
        >
          3. Refresh cart
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium" htmlFor="sku">
            SKU
          </label>
          <Input
            id="sku"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="product SKU"
            className="w-64 font-mono text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium" htmlFor="qty">
            Qty
          </label>
          <Input
            id="qty"
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || 1)}
            className="w-20"
          />
        </div>
        <AddToCartButton sku={sku} qty={qty} className="mb-0.5" />
        <Button
          type="button"
          disabled={pending || !sku}
          onClick={() =>
            startTransition(async () => {
              const res = await addToCartAction(sku, qty);
              appendLog(JSON.stringify(res));
              if (res.ok) setQuote(res.quoteId);
            })
          }
        >
          2. Add via action
        </Button>
      </div>

      <pre className="max-h-96 overflow-auto rounded-md border bg-muted p-3 text-xs">
        {log || "—"}
      </pre>
    </div>
  );
}
