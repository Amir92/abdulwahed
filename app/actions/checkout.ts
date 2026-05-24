"use server";

import { cookies } from "next/headers";

import {
  getAvailablePaymentMethods,
  getCustomerAddresses,
  getRegions,
  getShippingMethods,
  placeOrder as placeOrderApi,
  setShippingAddress,
} from "@/lib/api/checkout";
import { getCartDetails } from "@/lib/api/cart";
import { createCustomerCartAfterMerge } from "@/lib/api/cart-session";
import { getOrderById } from "@/lib/api/orders";
import { getPayfortOrderSettings, payfortVaultOrder } from "@/lib/api/payfort";
import { postTabbyCheckout } from "@/lib/api/tabby";
import { getTamaraOrderSettings } from "@/lib/api/tamara";
import {
  requireCustomerSession,
  requireCustomerSessionAction,
  type CustomerSession,
} from "@/lib/auth/require-customer";
import { paymentGatewayUrlError } from "@/lib/checkout/gateway-url";
import {
  mapCartForCheckout,
  mapCustomerAddresses,
  mapPaymentMethods,
  mapRegions,
  mapShippingAddressResponse,
  mapShippingMethods,
  parseOrderId,
  type CheckoutAddress,
  type PaymentMethodOption,
} from "@/lib/checkout/map-checkout-data";
import {
  buildShippingAddressPayload,
  parseCheckoutApiError,
} from "@/lib/checkout/shipping-address-payload";
import {
  filterCheckoutShippingMethods,
  isStorePickupEnabled,
  isStorePickupMethod,
} from "@/lib/checkout/store-pickup";
import {
  canPlaceOrderWithoutGateway,
  paymentGatewayLabel,
  requiresPaymentGateway,
} from "@/lib/checkout/payment-method-policy";
import {
  parsePayfortOrderSettings,
  parsePayfortVaultResponse,
  type PayfortRedirectPayload,
} from "@/lib/checkout/map-payfort";
import {
  formatTabbyCheckoutError,
  parseTabbyCheckoutResponse,
  tabbyAmountsFromOrder,
  tabbyBuyerFromOrder,
} from "@/lib/checkout/map-tabby";
import {
  formatTamaraCheckoutError,
  parseTamaraOrderSettingsResponse,
} from "@/lib/checkout/map-tamara";
import {
  getTabbyMinimumOrderAmount,
  getTamaraOrderLimits,
  restoreQuoteFromGatewayOrder,
  setPendingGatewayOrderCookie,
  validateTamaraOrderAmount,
} from "@/lib/checkout/restore-gateway-cart";
import { buildTabbyCheckoutPayload } from "@/lib/checkout/tabby-checkout-payload";
import { isPayfortNewCardMethod } from "@/lib/checkout/payment-method-policy";
import {
  DEFAULT_SESSION_COOKIE_PATH,
  QUOTE_COOKIE_MAX_AGE_SECONDS,
  STOREFRONT_SESSION_COOKIES,
  STORE_LOCALE_COOKIE,
} from "@/lib/session/constants";
import { readCustomerProfile } from "@/lib/session/read-customer-profile";

export type CheckoutAuthRequired = {
  ok: false;
  code: "AUTH_REQUIRED";
  redirectTo: string;
};

async function requireCheckoutSession(): Promise<
  { ok: true; session: CustomerSession } | CheckoutAuthRequired
> {
  return requireCustomerSessionAction("/checkout");
}

async function refreshQuoteCookieAfterOrder(
  handshake: string,
  mage: string
): Promise<void> {
  const created = await createCustomerCartAfterMerge({ handshake, mage });
  if (!created.ok) return;

  const jar = await cookies();
  jar.set(STOREFRONT_SESSION_COOKIES.quote, created.quoteId, {
    path: DEFAULT_SESSION_COOKIE_PATH,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: QUOTE_COOKIE_MAX_AGE_SECONDS,
  });
}

export type CheckoutBootstrap = {
  regions: { id: string | number; name: string }[];
  addresses: CheckoutAddress[];
  paymentMethods: PaymentMethodOption[];
  cart: NonNullable<ReturnType<typeof mapCartForCheckout>>;
};

export async function getCheckoutBootstrapAction(): Promise<
  { ok: true; data: CheckoutBootstrap } | { ok: false; code: string }
> {
  const session = await requireCustomerSession("/checkout");

  const [regionsRes, addressesRes, paymentsRes, cartRes] = await Promise.all([
    getRegions(session.handshake),
    getCustomerAddresses(session.handshake, session.mage),
    getAvailablePaymentMethods({
      handshake: session.handshake,
      mage: session.mage,
      quote: session.quote,
    }),
    session.quote
      ? getCartDetails({
          handshake: session.handshake,
          mage: session.mage,
          quote: session.quote,
        })
      : Promise.resolve({ ok: false as const, status: 0, body: null }),
  ]);

  const cart =
    cartRes.ok && cartRes.body ? mapCartForCheckout(cartRes.body) : null;
  if (!cart || cart.items.length === 0) {
    return { ok: false, code: "EMPTY_CART" };
  }

  return {
    ok: true,
    data: {
      regions: regionsRes.ok ? mapRegions(regionsRes.body) : [],
      addresses: addressesRes.ok ? mapCustomerAddresses(addressesRes.body) : [],
      paymentMethods: paymentsRes.ok ? mapPaymentMethods(paymentsRes.body) : [],
      cart,
    },
  };
}

export async function getShippingMethodsAction(
  regionId: string | number
): Promise<
  | { ok: true; methods: ReturnType<typeof mapShippingMethods> }
  | { ok: false; code: string }
> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const res = await getShippingMethods(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    regionId
  );

  if (!res.ok) return { ok: false, code: "SHIPPING_METHODS_FAILED" };

  const methods = filterCheckoutShippingMethods(mapShippingMethods(res.body));

  return { ok: true, methods };
}

export async function applyShippingMethodAction(params: {
  addressId: string | number;
  shippingMethodCode: string;
  storeId?: string | number;
}): Promise<
  | {
      ok: true;
      cart: NonNullable<ReturnType<typeof mapCartForCheckout>>;
      paymentMethods: PaymentMethodOption[];
    }
  | { ok: false; code: string; message?: string }
> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  if (isStorePickupMethod(params.shippingMethodCode) && !isStorePickupEnabled()) {
    return {
      ok: false,
      code: "STORE_PICKUP_DISABLED",
      message: "Store pickup is not available yet.",
    };
  }

  const addressesRes = await getCustomerAddresses(session.handshake, session.mage);
  if (!addressesRes.ok) return { ok: false, code: "ADDRESS_LOAD_FAILED" };

  const addresses = mapCustomerAddresses(addressesRes.body);
  const address = addresses.find((a) => String(a.id) === String(params.addressId));
  if (!address?.magento) return { ok: false, code: "ADDRESS_NOT_FOUND" };

  if (address.regionId == null) {
    return { ok: false, code: "ADDRESS_MISSING_REGION", message: "Address has no region_id" };
  }

  const profile = await readCustomerProfile();
  const payload = buildShippingAddressPayload(address.magento, params.shippingMethodCode, {
    email: profile?.email,
    storeId: params.storeId,
  });

  const res = await setShippingAddress(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    payload
  );

  if (!res.ok) {
    const message = parseCheckoutApiError(res.body) ?? undefined;
    return { ok: false, code: "SET_SHIPPING_FAILED", message };
  }

  const bodyRecord =
    res.body && typeof res.body === "object" ? (res.body as Record<string, unknown>) : null;
  if (bodyRecord?.error != null) {
    return {
      ok: false,
      code: "SET_SHIPPING_FAILED",
      message: parseCheckoutApiError(res.body) ?? undefined,
    };
  }

  const mapped = mapShippingAddressResponse(res.body);
  if (!mapped.cart) return { ok: false, code: "CART_PARSE_FAILED" };

  return {
    ok: true,
    cart: mapped.cart,
    paymentMethods:
      mapped.paymentMethods.length > 0 ? mapped.paymentMethods : [],
  };
}

export async function placeOrderAction(
  paymentMethodCode: string
): Promise<
  | { ok: true; orderId: string | null }
  | { ok: false; code: string; message?: string }
> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  if (requiresPaymentGateway(paymentMethodCode)) {
    const gateway = paymentGatewayLabel(paymentMethodCode);
    return {
      ok: false,
      code: "PAYMENT_GATEWAY_REQUIRED",
      message: `This payment method requires ${gateway}. Card/BNPL checkout is not wired in the new UI yet.`,
    };
  }

  if (!canPlaceOrderWithoutGateway(paymentMethodCode)) {
    return {
      ok: false,
      code: "PAYMENT_NOT_SUPPORTED",
      message: "This payment method cannot be completed from checkout yet.",
    };
  }

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const res = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: paymentMethodCode }
  );

  if (!res.ok) return { ok: false, code: "PLACE_ORDER_FAILED" };

  return { ok: true, orderId: parseOrderId(res.body) };
}

export type PayfortPaymentStartResult =
  | { ok: true; orderId: string; signedParams: Record<string, string>; actionUrl: string }
  | CheckoutAuthRequired
  | { ok: false; code: string; message?: string };

/**
 * Payfort new card: `createOrder` → signed settings (card fields added on client) → Payfort hosted page.
 * Uses the current quote for settings, then creates a fresh cart quote (legacy parity).
 */
export async function startPayfortNewCardAction(
  paymentMethodCode: string
): Promise<PayfortPaymentStartResult> {
  if (!isPayfortNewCardMethod(paymentMethodCode)) {
    return { ok: false, code: "INVALID_PAYMENT_METHOD" };
  }

  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const quoteForPayfort = session.quote;

  const orderRes = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: paymentMethodCode }
  );

  if (!orderRes.ok) {
    return {
      ok: false,
      code: "PLACE_ORDER_FAILED",
      message: parseCheckoutApiError(orderRes.body) ?? undefined,
    };
  }

  const orderId = parseOrderId(orderRes.body);
  if (!orderId) return { ok: false, code: "ORDER_ID_MISSING" };

  const settingsRes = await getPayfortOrderSettings(
    session.handshake,
    quoteForPayfort,
    orderId
  );

  if (!settingsRes.ok) {
    return {
      ok: false,
      code: "PAYFORT_SETTINGS_FAILED",
      message: parseCheckoutApiError(settingsRes.body) ?? undefined,
    };
  }

  const parsed = parsePayfortOrderSettings(settingsRes.body);
  if (!parsed) {
    return { ok: false, code: "PAYFORT_SETTINGS_PARSE_FAILED" };
  }

  const fallbackUrl = process.env.NEXT_PUBLIC_PAYFORT_FORM_URL;
  const actionUrl = parsed.actionUrl || fallbackUrl || "";
  const gatewayUrlError = paymentGatewayUrlError(actionUrl);
  if (gatewayUrlError) {
    return { ok: false, code: "PAYFORT_URL_INVALID", message: gatewayUrlError };
  }

  await refreshQuoteCookieAfterOrder(session.handshake, session.mage);

  return {
    ok: true,
    orderId,
    signedParams: parsed.fields,
    actionUrl,
  };
}

export type BaseetaPaymentStartResult = PayfortPaymentStartResult;

/**
 * Baseeta (بسيطة): same Payfort card flow as legacy `AddNewCard` with `fromBaseeta`.
 * Legacy calls `createOrder` with `aps_fort_cc` (not `baseetapayment`) then Payfort settings.
 */
export async function startBaseetaPaymentAction(): Promise<BaseetaPaymentStartResult> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const quoteForPayfort = session.quote;

  const orderRes = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: "aps_fort_cc" }
  );

  if (!orderRes.ok) {
    return {
      ok: false,
      code: "PLACE_ORDER_FAILED",
      message: parseCheckoutApiError(orderRes.body) ?? undefined,
    };
  }

  const orderId = parseOrderId(orderRes.body);
  if (!orderId) return { ok: false, code: "ORDER_ID_MISSING" };

  const settingsRes = await getPayfortOrderSettings(
    session.handshake,
    quoteForPayfort,
    orderId
  );

  if (!settingsRes.ok) {
    return {
      ok: false,
      code: "PAYFORT_SETTINGS_FAILED",
      message: parseCheckoutApiError(settingsRes.body) ?? undefined,
    };
  }

  const parsed = parsePayfortOrderSettings(settingsRes.body);
  if (!parsed) {
    return { ok: false, code: "PAYFORT_SETTINGS_PARSE_FAILED" };
  }

  const fallbackUrl = process.env.NEXT_PUBLIC_PAYFORT_FORM_URL;
  const actionUrl = parsed.actionUrl || fallbackUrl || "";
  const gatewayUrlError = paymentGatewayUrlError(actionUrl);
  if (gatewayUrlError) {
    return { ok: false, code: "PAYFORT_URL_INVALID", message: gatewayUrlError };
  }

  await refreshQuoteCookieAfterOrder(session.handshake, session.mage);

  return {
    ok: true,
    orderId,
    signedParams: parsed.fields,
    actionUrl,
  };
}

export type PayfortVaultStartResult =
  | { ok: true; orderId: string; redirect: PayfortRedirectPayload }
  | CheckoutAuthRequired
  | { ok: false; code: string; message?: string };

/** Payfort saved card: `createOrder` with `aps_fort_vault` → `vault-order` → hosted form. */
export async function startPayfortVaultAction(params: {
  cvv: string;
  publicHash: string;
}): Promise<PayfortVaultStartResult> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const cvv = params.cvv.replace(/\D/g, "");
  if (cvv.length !== 3) {
    return { ok: false, code: "INVALID_CVV", message: "Enter the 3-digit CVV" };
  }

  const orderRes = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: "aps_fort_vault" }
  );

  if (!orderRes.ok) {
    return {
      ok: false,
      code: "PLACE_ORDER_FAILED",
      message: parseCheckoutApiError(orderRes.body) ?? undefined,
    };
  }

  const orderId = parseOrderId(orderRes.body);
  if (!orderId) return { ok: false, code: "ORDER_ID_MISSING" };

  const vaultRes = await payfortVaultOrder({
    handshake: session.handshake,
    mage: session.mage,
    orderId,
    cvv,
    publicHash: params.publicHash,
  });

  if (!vaultRes.ok) {
    return {
      ok: false,
      code: "PAYFORT_VAULT_FAILED",
      message: parseCheckoutApiError(vaultRes.body) ?? undefined,
    };
  }

  const parsed = parsePayfortVaultResponse(vaultRes.body);
  if (!parsed || !parsed.success) {
    return {
      ok: false,
      code: "PAYFORT_VAULT_REJECTED",
      message: "Could not start payment for this card",
    };
  }

  const vaultUrlError = paymentGatewayUrlError(parsed.redirect.actionUrl);
  if (vaultUrlError) {
    return { ok: false, code: "PAYFORT_URL_INVALID", message: vaultUrlError };
  }

  await refreshQuoteCookieAfterOrder(session.handshake, session.mage);

  return { ok: true, orderId, redirect: parsed.redirect };
}

export type TabbyStartResult =
  | { ok: true; orderId: string; redirectUrl: string }
  | { ok: false; code: string; message?: string };

/** Tabby BNPL: `createOrder` with `tabby_installments` → `POST /tabby/checkout` → redirect. */
export async function startTabbyPaymentAction(): Promise<TabbyStartResult> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const tabbyMin = getTabbyMinimumOrderAmount();
  const cartRes = await getCartDetails({
    handshake: session.handshake,
    mage: session.mage,
    quote: session.quote,
  });
  if (cartRes.ok) {
    const cart = mapCartForCheckout(cartRes.body);
    if (cart && cart.grandTotal < tabbyMin) {
      return {
        ok: false,
        code: "TABBY_MIN_AMOUNT",
        message: `Tabby requires a minimum order of ${tabbyMin} SAR. Your cart total is ${cart.grandTotal} SAR.`,
      };
    }
  }

  const orderRes = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: "tabby_installments" }
  );

  if (!orderRes.ok) {
    return {
      ok: false,
      code: "PLACE_ORDER_FAILED",
      message: parseCheckoutApiError(orderRes.body) ?? undefined,
    };
  }

  const orderId = parseOrderId(orderRes.body);
  if (!orderId) return { ok: false, code: "ORDER_ID_MISSING" };

  await setPendingGatewayOrderCookie(orderId);

  const orderDetails = await getOrderById(session.handshake, orderId, session.mage);
  if (!orderDetails.ok) {
    return {
      ok: false,
      code: "ORDER_FETCH_FAILED",
      message: parseCheckoutApiError(orderDetails.body) ?? undefined,
    };
  }

  const amounts = tabbyAmountsFromOrder(orderDetails.body);
  const buyer = tabbyBuyerFromOrder(orderDetails.body, profile.email);
  if (!amounts || !buyer) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: "TABBY_ORDER_DATA_MISSING",
      message: "Could not read order totals or shipping address for Tabby",
    };
  }

  const orderTotal = Number.parseFloat(amounts.grandTotal);
  if (Number.isFinite(orderTotal) && orderTotal < tabbyMin) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: "TABBY_MIN_AMOUNT",
      message: `Tabby requires a minimum order of ${tabbyMin} SAR. Your order total is ${orderTotal} SAR.`,
    };
  }

  const jar = await cookies();
  const locale = jar.get(STORE_LOCALE_COOKIE)?.value?.slice(0, 2) || "en";

  const tabbyPayload = buildTabbyCheckoutPayload({ amounts, buyer, locale });
  const tabbyRes = await postTabbyCheckout(session.handshake, tabbyPayload);

  if (!tabbyRes.ok) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: "TABBY_CHECKOUT_FAILED",
      message: parseCheckoutApiError(tabbyRes.body) ?? undefined,
    };
  }

  const parsed = parseTabbyCheckoutResponse(tabbyRes.body);
  if (!parsed.webUrl) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: parsed.warnings.length > 0 ? "TABBY_REJECTED" : "TABBY_URL_MISSING",
      message: formatTabbyCheckoutError(parsed.warnings, tabbyMin),
    };
  }

  const tabbyUrlError = paymentGatewayUrlError(parsed.webUrl);
  if (tabbyUrlError) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return { ok: false, code: "TABBY_URL_INVALID", message: tabbyUrlError };
  }

  return { ok: true, orderId, redirectUrl: parsed.webUrl };
}

export type TamaraStartResult =
  | { ok: true; orderId: string; redirectUrl: string }
  | { ok: false; code: string; message?: string };

/** Tamara BNPL: `createOrder` → `GET /tamara/get-order-settings/{orderId}` → redirect. */
export async function startTamaraPaymentAction(
  paymentMethodCode = "tamara_pay_by_instalments_4"
): Promise<TamaraStartResult> {
  const auth = await requireCheckoutSession();
  if (!auth.ok) return auth;
  const session = auth.session;
  if (!session.quote) return { ok: false, code: "NO_QUOTE" };

  const profile = await readCustomerProfile();
  if (!profile?.email) return { ok: false, code: "NO_EMAIL" };

  const tamaraLimits = getTamaraOrderLimits();
  const cartRes = await getCartDetails({
    handshake: session.handshake,
    mage: session.mage,
    quote: session.quote,
  });
  if (cartRes.ok) {
    const cart = mapCartForCheckout(cartRes.body);
    if (cart) {
      const validationError = validateTamaraOrderAmount(cart.grandTotal);
      if (validationError) {
        return { ok: false, code: "TAMARA_AMOUNT_INVALID", message: validationError };
      }
    }
  }

  const orderRes = await placeOrderApi(
    { handshake: session.handshake, mage: session.mage, quote: session.quote },
    { email: profile.email, paymentMethod: paymentMethodCode }
  );

  if (!orderRes.ok) {
    return {
      ok: false,
      code: "PLACE_ORDER_FAILED",
      message: parseCheckoutApiError(orderRes.body) ?? undefined,
    };
  }

  const orderId = parseOrderId(orderRes.body);
  if (!orderId) return { ok: false, code: "ORDER_ID_MISSING" };

  await setPendingGatewayOrderCookie(orderId);

  const tamaraRes = await getTamaraOrderSettings(session.handshake, orderId);
  if (!tamaraRes.ok) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: "TAMARA_SETTINGS_FAILED",
      message: parseCheckoutApiError(tamaraRes.body) ?? undefined,
    };
  }

  const parsed = parseTamaraOrderSettingsResponse(tamaraRes.body);
  if (!parsed.redirectUrl) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return {
      ok: false,
      code: "TAMARA_URL_MISSING",
      message: formatTamaraCheckoutError(
        parsed.message,
        tamaraLimits.min,
        tamaraLimits.max
      ),
    };
  }

  const tamaraUrlError = paymentGatewayUrlError(parsed.redirectUrl);
  if (tamaraUrlError) {
    await restoreQuoteFromGatewayOrder(session.handshake, orderId, session.mage);
    return { ok: false, code: "TAMARA_URL_INVALID", message: tamaraUrlError };
  }

  return { ok: true, orderId, redirectUrl: parsed.redirectUrl };
}
