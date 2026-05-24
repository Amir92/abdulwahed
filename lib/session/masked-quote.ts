/**
 * Magento guest “masked” quote ids are non-numeric; customer quote ids are numeric.
 * Same rule as legacy `src/helpers/common/IsMaskCart.js`.
 */
export function isMaskedQuoteId(quote: string | undefined | null): boolean {
  if (quote == null || quote === "") return true;
  return quote.match(/^\d+$/) ? false : true;
}

/**
 * Legacy `MergeGuestCart.js` merges only when `quote.match(/^\d+$/) === null` and a
 * session exists — i.e. there is a quote id and it is not a digit-only customer id.
 */
export function shouldMergeMaskedGuestQuote(quote: string | undefined | null): boolean {
  if (quote == null || quote === "") return false;
  return quote.match(/^\d+$/) === null;
}
