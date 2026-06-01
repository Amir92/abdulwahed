"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { CategoryHrefs } from "@/lib/catalog/category-hrefs-types";
import {
  buildHomeCategoryTiles,
  type HomeCategoryIconSet,
  type HomeCategoryTile,
} from "@/lib/catalog/home-category-tiles";
import { cn } from "@/lib/utils";

/**
 * Category slider navigation — change this to try other styles:
 * - `hover-arrows` — chevrons appear on hover (desktop); visible on mobile when scrollable
 * - `arrows` — chevrons always visible when scrollable
 * - `fade-click` — gradient edge zones, click to scroll
 * - `fade-only` — gradient hints only (swipe/drag to scroll)
 * - `none` — no overlays (swipe/drag only)
 */
export type CategoryNavStyle = "hover-arrows" | "arrows" | "fade-click" | "fade-only" | "none";

const CATEGORY_NAV_STYLE: CategoryNavStyle = "hover-arrows";

/** Mobile: ~3 full + peek. Desktop: 10 full + ⅔ of the 11th card visible. */
const cardWidthClass =
  "w-[calc((100%-1.5rem)/3.75)] md:w-[calc((100%-7.5rem)/10.667)]";

function CategoryCard({
  name,
  image,
  href,
  imageClassName,
  legacyLayout,
  suppressClick,
}: HomeCategoryTile & { legacyLayout: boolean; suppressClick: boolean }) {
  return (
    <Link
      href={href}
      draggable={false}
      onClick={(e) => {
        if (suppressClick) e.preventDefault();
      }}
      className={cn(
        "group flex flex-shrink-0 snap-start flex-col items-center select-none",
        cardWidthClass
      )}
    >
      <div
        className={cn(
          "relative aspect-square w-full overflow-hidden rounded-xl",
          legacyLayout && "bg-secondary/40"
        )}
      >
        <Image
          src={image}
          alt={name}
          fill
          draggable={false}
          className={cn(
            "pointer-events-none transition-transform duration-300 group-hover:scale-105",
            legacyLayout ? "object-contain p-2" : "object-cover",
            imageClassName
          )}
          sizes="(max-width: 768px) 26vw, 11vw"
        />
      </div>
      <span className="mt-2 line-clamp-2 w-full text-center text-[11px] font-semibold leading-tight text-foreground transition-colors group-hover:text-primary sm:text-xs">
        {name}
      </span>
    </Link>
  );
}

function CategoryNavControls({
  style,
  canScrollLeft,
  canScrollRight,
  onScrollLeft,
  onScrollRight,
}: {
  style: CategoryNavStyle;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  onScrollLeft: () => void;
  onScrollRight: () => void;
}) {
  if (style === "none") return null;

  const showArrows = style === "hover-arrows" || style === "arrows";
  const showFadeClick = style === "fade-click";
  const showFadeOnly = style === "fade-only";

  const arrowVisibility = cn(
    "transition-all duration-200",
    style === "arrows" && "opacity-100",
    style === "hover-arrows" &&
      "opacity-100 md:opacity-0 md:pointer-events-none md:group-hover/category-slider:opacity-100 md:group-hover/category-slider:pointer-events-auto"
  );

  const arrowButtonClass =
    "absolute top-[38%] z-20 flex -translate-y-1/2 rounded-full border border-border bg-card p-2 shadow-sm transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-0";

  return (
    <>
      {showFadeOnly && (
        <>
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 start-0 z-10 w-10 bg-gradient-to-r from-background to-transparent transition-opacity duration-300 md:w-14",
              canScrollLeft ? "opacity-100" : "opacity-0"
            )}
            aria-hidden
          />
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 end-0 z-10 w-10 bg-gradient-to-l from-background to-transparent transition-opacity duration-300 md:w-14",
              canScrollRight ? "opacity-100" : "opacity-0"
            )}
            aria-hidden
          />
        </>
      )}

      {showFadeClick && (
        <>
          <button
            type="button"
            onClick={onScrollLeft}
            disabled={!canScrollLeft}
            aria-label="Show previous categories"
            className={cn(
              "absolute inset-y-0 start-0 z-20 w-12 bg-gradient-to-r from-background via-background/70 to-transparent transition-opacity duration-300 md:w-16",
              canScrollLeft
                ? "cursor-pointer opacity-100"
                : "pointer-events-none cursor-default opacity-0"
            )}
          />
          <button
            type="button"
            onClick={onScrollRight}
            disabled={!canScrollRight}
            aria-label="Show more categories"
            className={cn(
              "absolute inset-y-0 end-0 z-20 w-12 bg-gradient-to-l from-background via-background/70 to-transparent transition-opacity duration-300 md:w-16",
              canScrollRight
                ? "cursor-pointer opacity-100"
                : "pointer-events-none cursor-default opacity-0"
            )}
          />
        </>
      )}

      {showArrows && (
        <>
          <button
            type="button"
            onClick={onScrollLeft}
            disabled={!canScrollLeft}
            aria-label="Show previous categories"
            className={cn(arrowButtonClass, "start-0 sm:start-1", arrowVisibility)}
          >
            <ChevronLeft className="h-4 w-4 text-foreground" />
          </button>
          <button
            type="button"
            onClick={onScrollRight}
            disabled={!canScrollRight}
            aria-label="Show more categories"
            className={cn(arrowButtonClass, "end-0 sm:end-1", arrowVisibility)}
          >
            <ChevronRight className="h-4 w-4 text-foreground" />
          </button>
        </>
      )}
    </>
  );
}

type CategoryGridProps = {
  /** Resolved from `GET /api/categories` on the server (`slug` per `magento_id`). */
  categoryHrefs: CategoryHrefs;
  /** V1 uses `teal`; V2–V3 use `genai`; V4–V5 use `v4` blue product shots. */
  iconSet?: HomeCategoryIconSet;
};

export function CategoryGrid({ categoryHrefs, iconSet = "teal" }: CategoryGridProps) {
  const categories = useMemo(
    () => buildHomeCategoryTiles(categoryHrefs, iconSet),
    [categoryHrefs, iconSet]
  );
  const legacyLayout = iconSet === "legacy";

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, moved: false, startX: 0, scrollLeft: 0 });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [suppressClick, setSuppressClick] = useState(false);

  const updateScrollFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollFades();
    el.addEventListener("scroll", updateScrollFades, { passive: true });
    window.addEventListener("resize", updateScrollFades);

    return () => {
      el.removeEventListener("scroll", updateScrollFades);
      window.removeEventListener("resize", updateScrollFades);
    };
  }, [updateScrollFades, categories.length]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || e.button !== 0) return;
    dragState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragState.current.active) return;

    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 4) {
      dragState.current.moved = true;
      setSuppressClick(true);
    }
    el.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;

    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    dragState.current.active = false;
    setIsDragging(false);

    if (dragState.current.moved) {
      window.setTimeout(() => setSuppressClick(false), 0);
    } else {
      setSuppressClick(false);
    }
  };

  const scrollByDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("a");
    const cardStep = firstCard != null ? firstCard.offsetWidth + 12 : el.clientWidth / 3;
    const step =
      typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches
        ? cardStep * 3
        : cardStep;
    el.scrollBy({ left: direction === "left" ? -step : step, behavior: "smooth" });
  };

  return (
    <section className="py-5 md:py-6" aria-label="Shop by category">
      <div className="group/category-slider relative">
        <CategoryNavControls
          style={CATEGORY_NAV_STYLE}
          canScrollLeft={canScrollLeft}
          canScrollRight={canScrollRight}
          onScrollLeft={() => scrollByDirection("left")}
          onScrollRight={() => scrollByDirection("right")}
        />

        <div
          ref={scrollRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            "flex gap-3 overflow-x-auto scroll-smooth pb-1 touch-pan-x",
            "snap-x snap-proximity",
            isDragging ? "cursor-grabbing snap-none" : "cursor-grab",
            "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          )}
        >
          {categories.map((category) => (
            <CategoryCard
              key={category.name}
              {...category}
              legacyLayout={legacyLayout}
              suppressClick={suppressClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
