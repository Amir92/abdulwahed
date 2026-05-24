import { redirect } from "next/navigation";

import { getCartAction } from "@/app/actions/cart";
import { CartPageClient } from "@/components/cart/cart-page-client";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ payment?: string; reason?: string; payment_id?: string }>;
};

export default async function CartPage({ searchParams }: PageProps) {
  const { payment, reason, payment_id: paymentId } = await searchParams;

  if (paymentId?.trim()) {
    redirect(`/tabby/return?status=cancel&payment_id=${encodeURIComponent(paymentId.trim())}`);
  }

  const paymentFailed = payment === "failed";
  const paymentCancelled = payment === "cancelled";

  const result = await getCartAction();

  if (!result.ok) {
    return (
      <CartPageClient
        initialCart={null}
        errorCode={result.code}
        paymentFailed={paymentFailed}
        paymentCancelled={paymentCancelled}
        paymentFailureReason={reason}
      />
    );
  }

  return (
    <CartPageClient
      initialCart={result.cart}
      paymentFailed={paymentFailed}
      paymentCancelled={paymentCancelled}
      paymentFailureReason={reason}
    />
  );
}
