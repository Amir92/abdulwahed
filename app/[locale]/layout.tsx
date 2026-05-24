import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";

import { CategoryNavigationProvider } from "@/components/providers/category-navigation-provider";
import { getCategoryCatalog } from "@/lib/catalog/get-category-catalog";
import { routing } from "@/i18n/routing";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const categoryNavigation = await getCategoryCatalog(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <div className="min-h-screen" dir={dir} lang={locale}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <CategoryNavigationProvider navigation={categoryNavigation}>
          {children}
        </CategoryNavigationProvider>
      </NextIntlClientProvider>
    </div>
  );
}
