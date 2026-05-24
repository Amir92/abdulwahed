import { WishlistPageClient } from "@/components/account/wishlist-page-client";
import { loadAccountCustomerBrief } from "@/lib/account/load-account-orders-data";

export default async function WishlistPage() {
  const customer = await loadAccountCustomerBrief();
  return <WishlistPageClient customer={customer} />;
}
