import { AccountDashboardClient } from "@/components/account/account-dashboard-client";
import { loadAccountOrdersPageData } from "@/lib/account/load-account-orders-data";

export default async function AccountPage() {
  const data = await loadAccountOrdersPageData();
  return (
    <AccountDashboardClient customer={data.customer} orders={data.orders} ordersError={data.ordersError} />
  );
}
