export type CartLineItem = {
  itemId: number | string;
  name: string;
  sku: string;
  qty: number;
  imageUrl: string;
  productUrl?: string;
  price: number;
  originalPrice?: number;
  brandName?: string;
};

export type CartTotalsLine = {
  code?: string;
  title: string;
  value: number;
};

export type CartViewModel = {
  items: CartLineItem[];
  currency: string;
  subtotal: number;
  grandTotal: number;
  totalSegments: CartTotalsLine[];
  /** Applied promo code from Magento (`coupon_code`). */
  couponCode?: string | null;
  /** Discount amount (positive number). */
  couponDiscount?: number;
  /** Shipping charge from totals segments when present. */
  shippingAmount?: number;
};
