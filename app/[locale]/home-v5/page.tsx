import { getLocale } from "next-intl/server";

import { HomeV5 } from "@/components/home/home-v5";
import { getCategoryHrefs } from "@/lib/catalog/get-category-hrefs";

export default async function HomeV5Page() {
  const locale = await getLocale();
  const categoryHrefs = await getCategoryHrefs(locale);

  return <HomeV5 categoryHrefs={categoryHrefs} />;
}
