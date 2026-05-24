"use server";

import {
  deleteCustomerAddressApi,
  getCustomerAddressesApi,
  saveCustomerAddressApi,
} from "@/lib/api/customer-address";
import {
  extractStorefrontErrorMessage,
  extractStorefrontMutationError,
  extractStorefrontSuccessMessage,
} from "@/lib/api/storefront-error";
import type { NationalAddressFormData } from "@/lib/addresses/types";
import {
  buildMagentoAddressPayload,
  isValidNationalAddressId,
  isValidSaudiMobileForAddress,
} from "@/lib/addresses/magento-address";
import {
  mapCustomerAddresses,
  mapCustomerCities,
  type CheckoutAddress,
} from "@/lib/checkout/map-checkout-data";
import { readCustomerProfile } from "@/lib/session/read-customer-profile";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";
import { getCustomerCitiesApi } from "@/lib/api/customer-address";

export type AddressesActionResult =
  | { ok: true; addresses: CheckoutAddress[]; message?: string }
  | { ok: false; code: string; message?: string; detail?: unknown };

async function requireCustomerSession() {
  const session = await readStorefrontSession();
  const { handshake, mage } = session;
  if (!handshake || !mage) {
    return { ok: false as const, code: "NOT_LOGGED_IN", message: "Please sign in to manage addresses." };
  }
  return { ok: true as const, session: { handshake, mage } };
}

export async function listCustomerRegionsAction(): Promise<
  | { ok: true; regions: import("@/lib/checkout/map-checkout-data").CustomerRegion[] }
  | { ok: false; code: string; message?: string }
> {
  const auth = await requireCustomerSession();
  if (!auth.ok) return auth;

  const citiesRes = await getCustomerCitiesApi(auth.session.handshake, auth.session.mage);
  if (!citiesRes.ok) {
    return {
      ok: false,
      code: "REGIONS_LOAD_FAILED",
      message: "Could not load regions.",
    };
  }

  return { ok: true, regions: mapCustomerCities(citiesRes.body) };
}

export async function listCustomerAddressesAction(): Promise<AddressesActionResult> {
  const auth = await requireCustomerSession();
  if (!auth.ok) return auth;

  const res = await getCustomerAddressesApi(auth.session.handshake, auth.session.mage);
  if (!res.ok) {
    return {
      ok: false,
      code: "ADDRESS_LOAD_FAILED",
      message: extractStorefrontErrorMessage(res.body) ?? "Could not load addresses.",
      detail: res.body,
    };
  }

  return { ok: true, addresses: mapCustomerAddresses(res.body) };
}

export async function saveCustomerAddressAction(
  form: NationalAddressFormData,
  options?: { addressId?: string | number; makeDefault?: boolean }
): Promise<AddressesActionResult> {
  const auth = await requireCustomerSession();
  if (!auth.ok) return auth;

  if (!isValidSaudiMobileForAddress(form.phone)) {
    return {
      ok: false,
      code: "INVALID_PHONE",
      message: "Enter a valid Saudi mobile number (9 digits starting with 5).",
    };
  }
  if (!isValidNationalAddressId(form.shortCode)) {
    return {
      ok: false,
      code: "INVALID_NATIONAL_ADDRESS",
      message: "National address must be 4 letters followed by 4 numbers (e.g. RYNE6846).",
    };
  }

  const [citiesRes, profile, existingRes] = await Promise.all([
    getCustomerCitiesApi(auth.session.handshake, auth.session.mage),
    readCustomerProfile(),
    getCustomerAddressesApi(auth.session.handshake, auth.session.mage),
  ]);

  const regions = citiesRes.ok ? mapCustomerCities(citiesRes.body) : [];
  const existing = existingRes.ok ? mapCustomerAddresses(existingRes.body) : [];
  const isFirst = existing.length === 0;

  let payload: Record<string, unknown>;
  try {
    payload = buildMagentoAddressPayload(form, {
      customerId: profile?.id,
      addressId: options?.addressId,
      isDefault: options?.makeDefault ?? isFirst,
      regions,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "REGION_REQUIRED") {
      return {
        ok: false,
        code: "REGION_REQUIRED",
        message: "Please select your region / province from the list.",
      };
    }
    throw err;
  }

  const saved = await saveCustomerAddressApi(
    auth.session.handshake,
    auth.session.mage,
    payload
  );

  if (!saved.ok) {
    return {
      ok: false,
      code: "ADDRESS_SAVE_FAILED",
      message: extractStorefrontMutationError(saved.body) ?? "Could not save address.",
      detail: saved.body,
    };
  }

  const mutationError = extractStorefrontMutationError(saved.body);
  if (mutationError) {
    return { ok: false, code: "ADDRESS_SAVE_FAILED", message: mutationError, detail: saved.body };
  }

  const list = await getCustomerAddressesApi(auth.session.handshake, auth.session.mage);
  if (!list.ok) {
    return {
      ok: false,
      code: "ADDRESS_RELOAD_FAILED",
      message: "Address saved but could not refresh the list.",
      detail: list.body,
    };
  }

  return {
    ok: true,
    addresses: mapCustomerAddresses(list.body),
    message: extractStorefrontSuccessMessage(saved.body) ?? "Address saved successfully.",
  };
}

export async function deleteCustomerAddressAction(
  addressId: string | number
): Promise<AddressesActionResult> {
  const auth = await requireCustomerSession();
  if (!auth.ok) return auth;

  const removed = await deleteCustomerAddressApi(
    auth.session.handshake,
    auth.session.mage,
    addressId
  );

  if (!removed.ok) {
    return {
      ok: false,
      code: "ADDRESS_DELETE_FAILED",
      message: extractStorefrontMutationError(removed.body) ?? "Could not delete address.",
      detail: removed.body,
    };
  }

  const list = await getCustomerAddressesApi(auth.session.handshake, auth.session.mage);
  if (!list.ok) {
    return { ok: false, code: "ADDRESS_RELOAD_FAILED", detail: list.body };
  }

  return {
    ok: true,
    addresses: mapCustomerAddresses(list.body),
    message: "Address deleted.",
  };
}
