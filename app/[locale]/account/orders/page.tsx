import { OrdersPageClient } from "@/components/account/orders-page-client";
import { loadAccountOrdersPageData } from "@/lib/account/load-account-orders-data";

export default async function OrdersPage() {
  const data = await loadAccountOrdersPageData();
  return (
    <OrdersPageClient customer={data.customer} orders={data.orders} ordersError={data.ordersError} />
  );
}
