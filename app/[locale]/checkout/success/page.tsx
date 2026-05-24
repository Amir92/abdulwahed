import { localizedRedirect } from "@/lib/i18n/safe-navigation";

type PageProps = {
  searchParams: Promise<{ success?: string; order_id?: string }>;
};

/** Forward to canonical legacy-style path `/success`. */
export default async function CheckoutSuccessRedirect({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.success) query.set("success", params.success);
  if (params.order_id) query.set("order_id", params.order_id);
  const qs = query.toString();
  await localizedRedirect(qs ? `/success?${qs}` : "/success");
}
