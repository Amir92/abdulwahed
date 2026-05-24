import { PaymentPageClient } from "@/components/account/payment-page-client";
import { loadAccountPaymentPageData } from "@/lib/account/load-account-payment-page-data";

export default async function PaymentPage() {
  const data = await loadAccountPaymentPageData();
  return (
    <PaymentPageClient
      customer={data.customer}
      savedCards={data.savedCards}
      savedCardsError={data.savedCardsError}
      savedCardsInfo={data.savedCardsInfo}
    />
  );
}
