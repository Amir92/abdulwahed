import { getLocale } from "next-intl/server";

import { HomeV2 } from "@/components/home/home-v2";
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs";

export default async function HomeV2Page() {
  const locale = await getLocale();
  const categoryHrefs = await getCategoryHrefs(locale);

  return <HomeV2 categoryHrefs={categoryHrefs} />;
}
