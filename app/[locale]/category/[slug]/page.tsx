import { notFound } from "next/navigation";

import { HeaderV2 } from "@/components/header-v2";
import { Footer } from "@/components/footer";
import { BottomNav } from "@/components/bottom-nav";
import { findCategoryBySlug } from "@/lib/catalog/build-category-nav";
import { fetchCategories } from "@/lib/catalog/categories-api";
import { getCategoryLabel } from "@/lib/catalog/category-tree";
import { getCategoryCatalog } from "@/lib/catalog/get-category-catalog";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** New slugs not in the last build still render on first request. */
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];

  for (const locale of routing.locales) {
    try {
      const categories = await fetchCategories(locale);
      for (const { slug } of categories) {
        if (slug?.trim()) {
          params.push({ locale, slug: slug.trim() });
        }
      }
    } catch {
      /* API down at build — pages generated on demand */
    }
  }

  return params;
}

export default async function CategoryListingPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const catalog = await getCategoryCatalog(locale);
  const node = findCategoryBySlug(catalog.sections, slug);

  if (!node) {
    notFound();
  }

  const appLocale = locale === "ar" ? "ar" : "en";
  const title = getCategoryLabel(node, appLocale);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />
      <main className="mx-auto max-w-3xl px-4 py-12 text-center md:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Category</p>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Product listing for this category will connect to the catalog API soon. Browse subcategories
          from the menu or explore Photography in the meantime.
        </p>
        {node.children.length > 0 ? (
          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {node.children.map((child) => (
              <li key={child.id}>
                <Link
                  href={child.href}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
                >
                  {getCategoryLabel(child, appLocale)}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <Link href="/" className="mt-8 inline-block text-sm font-semibold text-primary hover:underline">
          Back to home
        </Link>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
