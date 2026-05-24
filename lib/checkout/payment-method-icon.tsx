"use client";

import { useState } from "react";
import Image from "next/image";
import { CreditCard } from "lucide-react";

/** Legacy checkout logos under `/public/imgs/payments/`. */
export function paymentMethodImageSrc(code: string, locale: "ar" | "en" = "en"): string {
  const byCode: Record<string, string> = {
    aps_fort_cc: "/imgs/payments/aps_fort_cc.png",
    tabby_installments: "/imgs/payments/tabby_installments.png",
    tamara_pay_by_instalments_4: "/imgs/payments/tamara_pay_by_instalments_4.png",
    baseetapayment: `/imgs/payments/baseetapayment-${locale}.png`,
    cashondelivery: "/imgs/payments/cashondelivery.png",
    phoenix_cashondelivery: "/imgs/payments/cashondelivery.png",
    free: "/imgs/payments/cashondelivery.png",
  };

  return byCode[code] ?? `/imgs/payments/${code}.png`;
}

type PaymentMethodIconProps = {
  code: string;
  title: string;
  locale?: "ar" | "en";
  className?: string;
};

export function PaymentMethodIcon({
  code,
  title,
  locale = "en",
  className = "h-8 w-auto max-w-[88px] object-contain flex-shrink-0",
}: PaymentMethodIconProps) {
  const [failed, setFailed] = useState(false);
  const src = paymentMethodImageSrc(code, locale);

  if (failed) {
    return <CreditCard className="h-5 w-5 text-primary flex-shrink-0" aria-hidden />;
  }

  return (
    <Image
      src={src}
      alt={title}
      width={88}
      height={32}
      className={className}
      unoptimized
      onError={() => setFailed(true)}
    />
  );
}
