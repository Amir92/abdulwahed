"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { CategoryHrefs } from "@/lib/catalog/category-hrefs-types";
import { cn } from "@/lib/utils";

type CompactPromoProps = {
  href: string;
  subtitle: string;
  title: string;
  cta: string;
  image: string;
  imageAlt: string;
  accent?: "teal" | "amber" | "violet";
};

function CompactPromoTile({
  href,
  subtitle,
  title,
  cta,
  image,
  imageAlt,
  accent = "teal",
}: CompactPromoProps) {
  const accentBg =
    accent === "amber"
      ? "from-amber-500/15 to-orange-400/5"
      : accent === "violet"
        ? "from-violet-500/15 to-primary/5"
        : "from-primary/20 to-cyan-400/10";

  return (
    <Link
      href={href}
      className="group relative flex min-h-[148px] flex-col overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm transition-all hover:border-primary/25 hover:shadow-md md:min-h-0 md:h-full"
    >
      <div className="relative z-10 flex flex-1 flex-col p-4 pb-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{subtitle}</p>
        <h3 className="mt-1.5 text-[15px] font-bold leading-tight text-foreground sm:text-base">
          {title}
        </h3>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-all group-hover:gap-1.5">
          {cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>

      <div
        className={`pointer-events-none absolute -bottom-2 end-0 flex h-[58%] w-[58%] items-end justify-end bg-gradient-to-tl ${accentBg} rounded-tl-[2rem]`}
      >
        <Image
          src={image}
          alt={imageAlt}
          width={140}
          height={140}
          className="relative z-10 mb-1 me-1 h-auto max-h-[100%] w-[88%] object-contain object-bottom drop-shadow-md transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-0.5"
          sizes="180px"
        />
      </div>
    </Link>
  );
}


/** Full-bleed creative for center column top slot. */
function CenterTopCreativeBanner({
  href,
  image,
  imageAlt,
  aspectRatio = "1024 / 338",
}: {
  href: string;
  image: string;
  imageAlt: string;
  /** Match image aspect ratio so object-cover does not crop left/right text. */
  aspectRatio?: string;
}) {
  return (
    <Link
      href={href}
      className="group relative block w-full shrink-0 overflow-hidden rounded-2xl border border-border/60 shadow-sm transition-all hover:shadow-md"
      style={{ aspectRatio }}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        sizes="(max-width: 768px) 100vw, 33vw"
        priority
      />
    </Link>
  );
}


/** Compact full-bleed creative for center column bottom row. */
function CompactCreativeBannerTile({
  href,
  image,
  imageAlt,
  aspectRatio,
}: {
  href: string;
  image: string;
  imageAlt: string;
  /** Match image aspect ratio on mobile so object-cover does not crop copy. */
  aspectRatio?: string;
}) {
  const mobileAspectClass =
    aspectRatio === "524 / 1024"
      ? "max-md:aspect-[524/1024]"
      : aspectRatio === "308 / 526"
        ? "max-md:aspect-[308/526]"
        : undefined;

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex min-h-[148px] overflow-hidden rounded-2xl border border-border/60 shadow-sm transition-all hover:shadow-md md:aspect-auto md:min-h-0 md:h-full",
        mobileAspectClass
      )}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        sizes="(max-width: 768px) 50vw, 15vw"
      />
    </Link>
  );
}

/** Center column: featured hero + two category tiles */
function CenterPromoColumn({
  categoryHrefs,
  centerTopBanner,
  centerBottomLeftBanner,
  centerBottomRightBanner,
}: {
  categoryHrefs: CategoryHrefs;
  centerTopBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
  centerBottomLeftBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
  centerBottomRightBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
}) {
  const centerTop = {
    href: centerTopBanner?.href ?? categoryHrefs.photography,
    image: centerTopBanner?.image ?? "/images/home/banner-promo-capture-perfection.png",
    imageAlt: centerTopBanner?.imageAlt ?? "Capture Perfection — Professional photography gear",
    aspectRatio: centerTopBanner?.aspectRatio ?? "1024 / 512",
  };
  const centerBottomLeft = {
    href: centerBottomLeftBanner?.href ?? categoryHrefs.photography,
    image: centerBottomLeftBanner?.image ?? "/images/home/banner-promo-photography.png",
    imageAlt:
      centerBottomLeftBanner?.imageAlt ??
      "Capture. Create. Inspire. — Premium photography equipment",
    aspectRatio: centerBottomLeftBanner?.aspectRatio ?? "524 / 1024",
  };
  const centerBottomRight = {
    href: centerBottomRightBanner?.href ?? categoryHrefs.phonesPersonalAudio,
    image: centerBottomRightBanner?.image ?? "/images/home/banner-promo-phones.png",
    imageAlt:
      centerBottomRightBanner?.imageAlt ??
      "Buy phones — Latest models, best prices, unbeatable performance",
    aspectRatio: centerBottomRightBanner?.aspectRatio ?? "524 / 1024",
  };

  return (
    <div className="flex min-h-[320px] flex-col gap-3 md:col-span-4 md:row-span-2 md:min-h-0">
      <CenterTopCreativeBanner
        href={centerTop.href}
        image={centerTop.image}
        imageAlt={centerTop.imageAlt}
        aspectRatio={centerTop.aspectRatio}
      />
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
        <CompactCreativeBannerTile
          href={centerBottomLeft.href}
          image={centerBottomLeft.image}
          imageAlt={centerBottomLeft.imageAlt}
          aspectRatio={centerBottomLeft.aspectRatio}
        />
        <CompactCreativeBannerTile
          href={centerBottomRight.href}
          image={centerBottomRight.image}
          imageAlt={centerBottomRight.imageAlt}
          aspectRatio={centerBottomRight.aspectRatio}
        />
      </div>
    </div>
  );
}


/** Full-bleed creative — copy and CTA live in the image asset. */
function CreativeBannerTile({
  href,
  image,
  imageAlt,
  className = "",
}: {
  href: string;
  image: string;
  imageAlt: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative block w-full min-h-[200px] overflow-hidden rounded-2xl border border-border/60 shadow-sm transition-all hover:shadow-lg md:min-h-0 md:h-full ${className}`}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        sizes="(max-width: 768px) 100vw, 40vw"
        priority
      />
    </Link>
  );
}


type PromoBannerSlot = {
  href?: string;
  image: string;
  imageAlt: string;
};

type HomePromoGridProps = {
  categoryHrefs: CategoryHrefs;
  /** Three equal columns — left, center, right (replaces mosaic layout). */
  equalColumns?: {
    left: PromoBannerSlot;
    center: PromoBannerSlot;
    right: PromoBannerSlot;
  };
  /** Override left masonry tile (defaults to kitchen upgrade banner). */
  leftBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
  };
  /** Override center column top tile (defaults to Capture Perfection). */
  centerTopBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
  /** Override center column bottom-left tile (defaults to photography banner). */
  centerBottomLeftBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
  /** Override center column bottom-right tile (defaults to phones banner). */
  centerBottomRightBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
  /** Override right masonry tile (defaults to De'Longhi banner). */
  rightBanner?: {
    href?: string;
    image: string;
    imageAlt: string;
    aspectRatio?: string;
  };
};

function EqualColumnsPromoGrid({
  categoryHrefs,
  equalColumns,
}: {
  categoryHrefs: CategoryHrefs;
  equalColumns: NonNullable<HomePromoGridProps["equalColumns"]>;
}) {
  const columns = [
    equalColumns.left,
    equalColumns.center,
    equalColumns.right,
  ] as const;

  const defaultHrefs = [
    categoryHrefs.photography,
    categoryHrefs.personalCare,
    categoryHrefs.coffeeMakersGrinders,
  ] as const;

  return (
    <section className="py-4 md:py-5" aria-label="Featured promotions">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:min-h-[520px]">
        {columns.map((column, index) => (
          <CreativeBannerTile
            key={column.image}
            className="aspect-[897/1024] min-h-0 md:aspect-auto md:h-full md:min-h-0"
            href={column.href ?? defaultHrefs[index]}
            image={column.image}
            imageAlt={column.imageAlt}
          />
        ))}
      </div>
    </section>
  );
}

/** Walmart-inspired promo mosaic — placed above Flash Deals on the homepage. */
export function HomePromoGrid({
  categoryHrefs,
  equalColumns,
  leftBanner,
  centerTopBanner,
  centerBottomLeftBanner,
  centerBottomRightBanner,
  rightBanner,
}: HomePromoGridProps) {
  if (equalColumns) {
    return <EqualColumnsPromoGrid categoryHrefs={categoryHrefs} equalColumns={equalColumns} />;
  }

  const left = {
    href: leftBanner?.href ?? categoryHrefs.smallAppliances,
    image: leftBanner?.image ?? "/images/home/banner-home-kitchen.png",
    imageAlt: leftBanner?.imageAlt ?? "Upgrade your home — Premium appliances, up to 40% off",
  };
  const right = {
    href: rightBanner?.href ?? categoryHrefs.coffeeMakersGrinders,
    image: rightBanner?.image ?? "/images/home/banner-promo-delonghi.png",
    imageAlt: rightBanner?.imageAlt ?? "De'Longhi coffee machines — Better coffee, every day",
    aspectRatio: rightBanner?.aspectRatio ?? "308 / 526",
  };

  return (
    <section className="py-4 md:py-5" aria-label="Featured promotions">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:grid-rows-2 md:min-h-[600px]">
        <CreativeBannerTile
          className="aspect-[885/1024] min-h-0 md:aspect-auto md:col-span-5 md:row-span-2 md:h-full md:min-h-0"
          href={left.href}
          image={left.image}
          imageAlt={left.imageAlt}
        />

        <CenterPromoColumn
          categoryHrefs={categoryHrefs}
          centerTopBanner={centerTopBanner}
          centerBottomLeftBanner={centerBottomLeftBanner}
          centerBottomRightBanner={centerBottomRightBanner}
        />

        <CreativeBannerTile
          className="aspect-[308/526] min-h-0 md:aspect-auto md:col-span-3 md:row-span-2 md:h-full md:min-h-0"
          href={right.href}
          image={right.image}
          imageAlt={right.imageAlt}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:hidden">
        <CompactPromoTile
          href={categoryHrefs.floorCare}
          subtitle="Floor care"
          title="Vacuum cleaners"
          cta="Shop Dyson"
          image="/images/home/prod-dyson-v15.jpg"
          imageAlt="Vacuum"
        />
        <CompactPromoTile
          href={categoryHrefs.lighting}
          subtitle="For creators"
          title="Studio lighting"
          cta="Shop Godox"
          image="/images/home/prod-godox-led.jpg"
          imageAlt="Godox LED"
          accent="violet"
        />
      </div>
    </section>
  );
}
