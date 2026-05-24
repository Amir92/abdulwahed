import { redirect } from "next/navigation";

/** Server Component safe — redirects to Route Handler that sets cookies. */
export function redirectFailedPaymentReturn(orderId: string, reason?: string): never {
  const params = new URLSearchParams({ order_id: orderId });
  if (reason?.trim()) {
    params.set("reason", reason.trim());
  }
  redirect(`/payment-return?${params.toString()}`);
}
