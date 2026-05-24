"use client";

/**
 * Temporary: fed by `GET /api/categories` via {@link useCategoryNavigation}.
 * TODO: swap to dedicated top-nav API when available.
 */

import { useState } from "react";
import { useLocale } from "next-intl";
import {
  Camera,
  ChevronDown,
  ChevronRight,
  Coffee,
  Gamepad2,
  Scissors,
  Smartphone,
  Tv,
  type LucideIcon,
} from "lucide-react";

import { useCategoryNavigation } from "@/components/providers/category-navigation-provider";
import { Link } from "@/i18n/navigation";
import { CategoryMagentoId } from "@/lib/catalog/category-hrefs-types";
import { getCategoryLabel, type NavCategoryNode } from "@/lib/catalog/category-tree";
import type { AppLocale } from "@/i18n/routing";

const L1_ICONS_BY_MAGENTO_ID: Record<number, LucideIcon> = {
  [CategoryMagentoId.phonesPersonalAudio]: Smartphone,
  [CategoryMagentoId.gaming]: Gamepad2,
  [CategoryMagentoId.tvEntertainment]: Tv,
  [CategoryMagentoId.smallAppliances]: Coffee,
  [CategoryMagentoId.personalCare]: Scissors,
  [CategoryMagentoId.photography]: Camera,
};

function iconForSection(section: NavCategoryNode): LucideIcon {
  if (section.magentoId != null && L1_ICONS_BY_MAGENTO_ID[section.magentoId]) {
    return L1_ICONS_BY_MAGENTO_ID[section.magentoId];
  }
  return ChevronRight;
}

function MobileCategoryLinks({
  nodes,
  locale,
  depth,
  onNavigate,
}: {
  nodes: NavCategoryNode[];
  locale: AppLocale;
  depth: number;
  onNavigate: () => void;
}) {
  if (nodes.length === 0) return null;

  return (
    <ul className={depth > 0 ? "ms-3 mt-1 space-y-0.5 border-s border-border ps-2" : "space-y-0.5"}>
      {nodes.map((node) => (
        <MobileCategoryItem key={node.id} node={node} locale={locale} depth={depth} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

function MobileCategoryItem({
  node,
  locale,
  depth,
  onNavigate,
}: {
  node: NavCategoryNode;
  locale: AppLocale;
  depth: number;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children.length > 0;
  const label = getCategoryLabel(node, locale);

  if (!hasChildren) {
    return (
      <li>
        <Link
          href={node.href}
          onClick={onNavigate}
          className="flex rounded-lg px-2 py-1.5 text-sm text-foreground hover:bg-secondary"
        >
          {label}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <div className="flex items-center gap-1">
        <Link
          href={node.href}
          onClick={onNavigate}
          className="flex-1 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
        >
          {label}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Collapse" : "Expand"}
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open ? (
        <MobileCategoryLinks
          nodes={node.children}
          locale={locale}
          depth={depth + 1}
          onNavigate={onNavigate}
        />
      ) : null}
    </li>
  );
}

type CategoryMobileMenuProps = {
  onNavigate?: () => void;
};

export function CategoryMobileMenu({ onNavigate }: CategoryMobileMenuProps) {
  const locale = useLocale() as AppLocale;
  const { sections } = useCategoryNavigation();
  const [openL1, setOpenL1] = useState<string | null>(null);

  const close = () => onNavigate?.();

  return (
    <div className="space-y-1">
      {sections.map((section) => {
        const Icon = iconForSection(section);
        const isOpen = openL1 === section.id;
        return (
          <div key={section.id} className="rounded-xl border border-border overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenL1(isOpen ? null : section.id)}
              className="flex w-full items-center gap-3 bg-secondary/30 px-3 py-2.5 text-start text-sm font-semibold"
            >
              <Icon className="h-4 w-4 flex-shrink-0 text-primary" />
              <span className="flex-1">{getCategoryLabel(section, locale)}</span>
              <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen ? (
              <div className="px-2 py-2">
                <Link
                  href={section.href}
                  onClick={close}
                  className="mb-2 flex items-center gap-1 px-2 text-xs font-semibold text-primary"
                >
                  {locale === "ar" ? "عرض الكل" : "View all"}
                  <ChevronRight className="h-3 w-3" />
                </Link>
                <MobileCategoryLinks
                  nodes={section.children}
                  locale={locale}
                  depth={0}
                  onNavigate={close}
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
