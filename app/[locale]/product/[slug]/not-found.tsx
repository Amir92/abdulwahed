import { getTranslations } from "next-intl/server";
import { PackageX } from "lucide-react";

import { Footer } from "@/components/footer";
import { HeaderV2 } from "@/components/header-v2";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function ProductNotFound() {
  const t = await getTranslations("ProductNotFound");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <HeaderV2 />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:py-24">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <PackageX className="h-10 w-10 text-muted-foreground" aria-hidden />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t("eyebrow")}</p>
        <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">{t("title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t("description")}</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild className="bg-brand-gradient text-white hover:opacity-90">
            <Link href="/">{t("home")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/cameras">{t("browse")}</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
