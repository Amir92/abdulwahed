"use client";

/**
 * Temporary: fed by `GET /api/categories` via {@link useCategoryNavigation}.
 * TODO: swap to dedicated top-nav API (brands, deals, etc.) when available.
 */

import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { ChevronRight } from "lucide-react";

import { useCategoryNavigation } from "@/components/providers/category-navigation-provider";
import { Link } from "@/i18n/navigation";
import { getCategoryLabel, type NavCategoryNode } from "@/lib/catalog/category-tree";
import type { AppLocale } from "@/i18n/routing";

type CategoryMegaMenuProps = {
  scrolled?: boolean;
};

function MegaColumn({ node, locale }: { node: NavCategoryNode; locale: AppLocale }) {
  return (
    <div className="min-w-0">
      <Link
        href={node.href}
        className="mb-2 block text-sm font-bold text-foreground hover:text-primary transition-colors"
      >
        {getCategoryLabel(node, locale)}
      </Link>
      {node.children.length > 0 ? (
        <ul className="space-y-1.5">
          {node.children.map((l3) => (
            <li key={l3.id}>
              <Link
                href={l3.href}
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {getCategoryLabel(l3, locale)}
              </Link>
              {l3.children.length > 0 ? (
                <ul className="mt-1 ms-1 space-y-1 border-s border-border ps-2.5">
                  {l3.children.map((l4) => (
                    <li key={l4.id}>
                      <Link
                        href={l4.href}
                        className="block text-xs text-muted-foreground/90 hover:text-primary transition-colors"
                      >
                        {getCategoryLabel(l4, locale)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function CategoryMegaMenu({ scrolled = false }: CategoryMegaMenuProps) {
  const locale = useLocale() as AppLocale;
  const { sections } = useCategoryNavigation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = sections.find((s) => s.id === activeId) ?? null;

  const open = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveId(id);
  };

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setActiveId(null), 200);
  };

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  return (
    <nav
      className={`hidden border-t border-border md:block transition-all duration-300 ${
        scrolled ? "max-h-0 opacity-0 pointer-events-none overflow-hidden" : "overflow-visible"
      }`}
    >
      <div className="relative mx-auto max-w-[1440px] px-6">
        <ul className="flex items-center gap-0.5 overflow-x-auto py-2 scrollbar-none">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <li
                key={section.id}
                className="flex-shrink-0"
                onMouseEnter={() => open(section.id)}
                onMouseLeave={scheduleClose}
              >
                <Link
                  href={section.href}
                  className={`relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  {getCategoryLabel(section, locale)}
                </Link>
              </li>
            );
          })}
        </ul>

        {active && active.children.length > 0 ? (
          <div
            className="absolute left-0 right-0 top-full z-50 rounded-b-2xl border border-t-0 border-border bg-card shadow-2xl"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <div className="grid max-h-[min(70vh,520px)] grid-cols-2 gap-x-8 gap-y-6 overflow-y-auto p-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {active.children.map((l2) => (
                <MegaColumn key={l2.id} node={l2} locale={locale} />
              ))}
            </div>
            <div className="flex items-center justify-between rounded-b-2xl border-t border-border bg-secondary/40 px-6 py-3">
              <span className="text-xs text-muted-foreground">
                {locale === "ar" ? "تسوق" : "Shop"} {getCategoryLabel(active, locale)}
              </span>
              <Link
                href={active.href}
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                {locale === "ar" ? "عرض الكل" : "View all"}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
