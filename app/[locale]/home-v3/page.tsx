import { getLocale } from "next-intl/server";

import { HomeV3 } from "@/components/home/home-v3";
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs";

export default async function HomeV3Page() {
  const locale = await getLocale();
  const categoryHrefs = await getCategoryHrefs(locale);

  return <HomeV3 categoryHrefs={categoryHrefs} />;
}
