import { getLocale } from "next-intl/server";

import { HomeV1 } from "@/components/home/home-v1";
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs";

export default async function HomePage() {
  const locale = await getLocale();
  const categoryHrefs = await getCategoryHrefs(locale);

  return <HomeV1 categoryHrefs={categoryHrefs} />;
}
