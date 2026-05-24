import { getCheckoutBootstrapAction } from "@/app/actions/checkout";
import { localizedRedirect } from "@/lib/i18n/safe-navigation";
import { redirectFailedPaymentReturn } from "@/lib/checkout/redirect-failed-payment";
import { CheckoutPageClient } from "@/components/checkout/checkout-page-client";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ success?: string; order_id?: string; reason?: string }>;
};

export default async function CheckoutPage({ searchParams }: PageProps) {
  const params = await searchParams;

  // Legacy Payfort failure URL: /checkout?success=false&order_id=…&reason=…
  if (params.success === "false" && params.order_id?.trim()) {
    redirectFailedPaymentReturn(params.order_id.trim(), params.reason);
  }

  const result = await getCheckoutBootstrapAction();

  if (!result.ok) {
    await localizedRedirect("/cart");
  }

  return <CheckoutPageClient bootstrap={result.data} />;
}
