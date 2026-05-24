/** Port of legacy `validatePrice` / `priceFormattedObject` for cart line items. */
export function priceFormattedObject(item: Record<string, unknown>) {
  const ext = item.extension_attributes as Record<string, unknown> | undefined;
  const pricesWithTax = item.prices_with_tax as Record<string, unknown> | undefined;

  return {
    discounted_price: ext?.special_price ?? pricesWithTax?.discounted_price ?? 0,
    original_price: ext?.original_price ?? pricesWithTax?.original_price ?? 0,
    discounted_price_from: ext?.special_price_from ?? pricesWithTax?.discounted_price_from,
    discounted_price_to: ext?.special_price_to ?? pricesWithTax?.discounted_price_to ?? "",
  };
}

export function validatePrice(prices: {
  discounted_price: unknown;
  original_price: unknown;
  discounted_price_from: unknown;
  discounted_price_to: unknown;
}) {
  const now = new Date();
  const startDate = prices.discounted_price_from
    ? new Date(String(prices.discounted_price_from))
    : null;
  const endRaw = prices.discounted_price_to
    ? String(prices.discounted_price_to).replace("00:00:00", "23:59:59")
    : "";
  const endDate = endRaw ? new Date(endRaw) : null;

  const originalPrice = Number(prices.original_price) || 0;
  let specialPrice: number | null = null;

  const discounted = Number(prices.discounted_price) || 0;
  const withinPeriod =
    startDate &&
    !Number.isNaN(startDate.getTime()) &&
    ((endDate && !Number.isNaN(endDate.getTime()) && now >= startDate && now <= endDate) ||
      (prices.discounted_price_to === "" && now >= startDate)) &&
    discounted > 0 &&
    discounted < originalPrice;

  if (withinPeriod) {
    specialPrice = discounted;
  }

  const unitPrice = specialPrice ?? originalPrice;
  return { originalPrice, unitPrice };
}
