import "server-only";

import { createCustomerCartAfterMerge } from "@/lib/api/cart-session";
import { getAvailablePaymentMethods } from "@/lib/api/checkout";
import { extractStorefrontErrorMessage } from "@/lib/api/storefront-error";
import {
  collectSavedCardsFromPaymentMethods,
  mapPaymentMethods,
} from "@/lib/checkout/map-checkout-data";
import { loadAccountCustomerBrief } from "@/lib/account/load-account-orders-data";
import type { AccountCustomerView } from "@/lib/customer/account-mappers";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

import { mapSavedCardOptionsToAccountViews, type AccountPaymentCardView } from "./account-payment-cards";

/** Set to `false` when `GET /mstore/available-payment-methods` returns vault tokens on `/account/payment` the same way checkout does. */
const ACCOUNT_PAYMENT_SAVED_CARDS_DISABLED = true;

export type AccountPaymentPageData = {
  customer: AccountCustomerView | null;
  savedCards: AccountPaymentCardView[];
  savedCardsError: string | null;
  /** Non-error notice (e.g. feature disabled). Shown instead of the “no cards” empty state. */
  savedCardsInfo: string | null;
};

/**
 * Cards from `GET /mstore/available-payment-methods/:checkQuote` (same as checkout).
 * Saved tokens are often scoped to an active **quote**; account pages may have no `quote`
 * cookie while `/checkout` does — we retry once with a fresh customer cart id when needed.
 *
 * **Disabled (2026-05):** Production still returns no vault rows for this RSC session while
 * checkout shows the same user’s saved MADA card. Re-enable after capturing/compare API
 * JSON or a dedicated account endpoint. See `docs/API_INTEGRATION_PLAN.md` §5.11.
 */
export async function loadAccountPaymentPageData(): Promise<AccountPaymentPageData> {
  const customer = await loadAccountCustomerBrief();

  if (ACCOUNT_PAYMENT_SAVED_CARDS_DISABLED) {
    return {
      customer,
      savedCards: [],
      savedCardsError: null,
      savedCardsInfo:
        "Saved cards are not shown on this page yet (storefront response does not match checkout for the same session). You can still pay with a saved card from checkout.",
    };
  }

  const session = await readStorefrontSession();

  if (!session.handshake || !session.mage) {
    return { customer, savedCards: [], savedCardsError: null, savedCardsInfo: null };
  }

  async function fetchCards(quote: string | undefined) {
    return getAvailablePaymentMethods({
      handshake: session.handshake!,
      mage: session.mage!,
      quote,
    });
  }

  let res = await fetchCards(session.quote);
  let methods = res.ok ? mapPaymentMethods(res.body) : [];
  let raw = collectSavedCardsFromPaymentMethods(methods);

  // Some storefronts only attach vault tokens when the quote header is omitted or differs.
  if (raw.length === 0 && res.ok && session.quote) {
    const noQuoteRes = await fetchCards(undefined);
    if (noQuoteRes.ok) {
      res = noQuoteRes;
      methods = mapPaymentMethods(res.body);
      raw = collectSavedCardsFromPaymentMethods(methods);
    }
  }

  if (raw.length === 0 && res.ok) {
    const created = await createCustomerCartAfterMerge({
      handshake: session.handshake,
      mage: session.mage,
    });
    if (created.ok && created.quoteId && created.quoteId !== session.quote) {
      const alt = await fetchCards(created.quoteId);
      if (alt.ok) {
        res = alt;
        methods = mapPaymentMethods(res.body);
        raw = collectSavedCardsFromPaymentMethods(methods);
      }
    }
  }

  if (!res.ok) {
    return {
      customer,
      savedCards: [],
      savedCardsError:
        extractStorefrontErrorMessage(res.body) ??
        "We couldn’t load saved cards. You can still add a card at checkout.",
      savedCardsInfo: null,
    };
  }

  return {
    customer,
    savedCards: mapSavedCardOptionsToAccountViews(raw),
    savedCardsError: null,
    savedCardsInfo: null,
  };
}
