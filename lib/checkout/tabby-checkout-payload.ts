/** Build Tabby checkout body — legacy `services/checkout/tabby/index.js`. */

export type TabbyBuyerAddress = {
  firstname: string;
  lastname: string;
  email: string;
  telephone: string;
  city: string;
  streetLine: string;
};

export type TabbyOrderAmounts = {
  grandTotal: string;
  taxAmount: string;
  discountAmount: string;
  shippingAmount: string;
  incrementId: string;
};

function tabbyUtcTimestamp(): string {
  const iso = new Date().toISOString();
  return `${iso.slice(0, 19)}Z`;
}

function tabbyPhone(telephone: string): string {
  const digits = telephone.replace(/\D/g, "");
  const lastNine = digits.slice(-9);
  return lastNine ? `966${lastNine}` : "966500000000";
}

export function buildTabbyCheckoutPayload(params: {
  amounts: TabbyOrderAmounts;
  buyer: TabbyBuyerAddress;
  locale: string;
}): Record<string, unknown> {
  const { amounts, buyer, locale } = params;
  const name = `${buyer.firstname} ${buyer.lastname}`.trim() || "Customer";

  return {
    payment: {
      amount: amounts.grandTotal,
      currency: "SAR",
      buyer: {
        phone: tabbyPhone(buyer.telephone),
        email: buyer.email,
        name,
      },
      shipping_address: {
        city: buyer.city,
        address: buyer.streetLine,
      },
      order: {
        tax_amount: amounts.taxAmount,
        shipping_amount: amounts.shippingAmount,
        discount_amount: amounts.discountAmount,
        updated_at: tabbyUtcTimestamp(),
        reference_id: amounts.incrementId,
      },
    },
    lang: locale,
    merchant_urls: {
      success: process.env.NEXT_PUBLIC_TABBY_SUCCESS ?? "",
      cancel: process.env.NEXT_PUBLIC_TABBY_CANCEL ?? "",
      failure: process.env.NEXT_PUBLIC_TABBY_FAILURE ?? "",
    },
    create_token: false,
    token: null,
    merchant_code: "main_website_store_SAR",
  };
}
