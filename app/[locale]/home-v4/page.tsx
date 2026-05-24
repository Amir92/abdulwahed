import { getLocale } from "next-intl/server";

import { HomeV4 } from "@/components/home/home-v4";
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs";

export default async function HomeV4Page() {
  const locale = await getLocale();
  const categoryHrefs = await getCategoryHrefs(locale);

  return <HomeV4 categoryHrefs={categoryHrefs} />;
}
