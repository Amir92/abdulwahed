import { AddressesPageClient } from "@/components/account/addresses-page-client";
import { loadAccountAddressesPageData } from "@/lib/account/load-account-addresses-data";

export default async function AddressesPage() {
  const data = await loadAccountAddressesPageData();
  return (
    <AddressesPageClient
      customer={data.customer}
      initialAddresses={data.addresses}
      initialLoadError={data.loadError}
    />
  );
}
