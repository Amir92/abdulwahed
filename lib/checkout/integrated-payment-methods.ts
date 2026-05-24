import type { PaymentMethodOption } from "@/lib/checkout/map-checkout-data";

/** Payment methods wired in the new checkout UI — hide the rest from Magento list. */
const INTEGRATED_CHECKOUT_PAYMENT_CODES = new Set([
  "cashondelivery",
  "phoenix_cashondelivery",
  "free",
  "aps_fort_cc",
  "baseetapayment",
  "tabby_installments",
  "tamara_pay_by_instalments_4",
]);

export type PaymentMethodDisplay = {
  label: string;
  subtitle?: string;
};

const DISPLAY_OVERRIDES: Record<string, PaymentMethodDisplay> = {
  aps_fort_cc: {
    label: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, Mada",
  },
  baseetapayment: {
    label: "Baseeta",
    subtitle: "Pay in installments",
  },
  tabby_installments: {
    label: "Tabby",
    subtitle: "4 interest-free payments",
  },
  tamara_pay_by_instalments_4: {
    label: "Tamara",
    subtitle: "Split in 3 payments",
  },
  cashondelivery: {
    label: "Cash on Delivery",
    subtitle: "Pay when you receive",
  },
  phoenix_cashondelivery: {
    label: "Cash on Delivery",
    subtitle: "Pay when you receive",
  },
  free: {
    label: "No payment required",
    subtitle: undefined,
  },
};

export function isIntegratedCheckoutPayment(code: string): boolean {
  return INTEGRATED_CHECKOUT_PAYMENT_CODES.has(code);
}

/** Checkout display order: card → Tabby → Tamara → Baseeta → COD. */
const PAYMENT_METHOD_SORT_ORDER: Record<string, number> = {
  aps_fort_cc: 0,
  tabby_installments: 1,
  tamara_pay_by_instalments_4: 2,
  baseetapayment: 3,
  cashondelivery: 4,
  phoenix_cashondelivery: 4,
  free: 5,
};

export function sortIntegratedPaymentMethods(
  methods: PaymentMethodOption[]
): PaymentMethodOption[] {
  return [...methods].sort((a, b) => {
    const orderA = PAYMENT_METHOD_SORT_ORDER[a.code] ?? 99;
    const orderB = PAYMENT_METHOD_SORT_ORDER[b.code] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.title.localeCompare(b.title);
  });
}

export function filterIntegratedPaymentMethods(
  methods: PaymentMethodOption[]
): PaymentMethodOption[] {
  return sortIntegratedPaymentMethods(
    methods.filter((m) => isIntegratedCheckoutPayment(m.code))
  );
}

export function getPaymentMethodDisplay(pm: PaymentMethodOption): PaymentMethodDisplay {
  const override = DISPLAY_OVERRIDES[pm.code];
  if (override) return override;

  return {
    label: pm.title || pm.code.replace(/_/g, " "),
    subtitle: undefined,
  };
}
