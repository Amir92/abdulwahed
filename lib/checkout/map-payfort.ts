import { isValidPaymentGatewayUrl } from "@/lib/checkout/gateway-url";
import { pathContainsUndefined } from "@/lib/i18n/safe-navigation-utils";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function stringifyField(value: unknown): string {
  if (value == null) return "";
  const s = String(value);
  return pathContainsUndefined(s) ? "" : s;
}

export type SavedCardOption = {
  type: string;
  maskedCC: string;
  publicHash: string;
  expirationDate: string;
};

function extractPublicHash(r: Record<string, unknown>): string | null {
  const direct = r.public_hash ?? r.publicHash ?? r.gateway_token ?? r.public_token ?? r.token;
  if (typeof direct === "string" && direct.trim()) return direct.trim();

  const det = asRecord(r.details);
  if (det) {
    const h = det.public_hash ?? det.publicHash ?? det.gateway_token;
    if (typeof h === "string" && h.trim()) return h.trim();
  }

  const pm = asRecord(r.payment_method);
  if (pm) {
    const h = pm.public_hash ?? pm.publicHash;
    if (typeof h === "string" && h.trim()) return h.trim();
  }

  return null;
}

export function mapSavedCards(data: unknown): SavedCardOption[] {
  if (!Array.isArray(data)) return [];

  const cards: SavedCardOption[] = [];
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const r = asRecord(row);
    if (!r) continue;
    const maskedCC = String(r.maskedCC ?? r.masked_cc ?? r.maskedPan ?? "");
    const publicHash =
      extractPublicHash(r) ??
      (maskedCC ? `account-display:${maskedCC}:${String(r.type ?? i)}` : null);
    if (!publicHash) continue;
    cards.push({
      type: String(r.type ?? ""),
      maskedCC,
      publicHash: String(publicHash),
      expirationDate: String(r.expirationDate ?? r.expiration_date ?? ""),
    });
  }
  return cards;
}

export type PayfortRedirectPayload = {
  actionUrl: string;
  fields: Record<string, string>;
};

/** Parse `GET /payfort/get-order-settings/{orderId}` — `{ params, url }`. */
export function parsePayfortOrderSettings(body: unknown): PayfortRedirectPayload | null {
  const root = asRecord(body);
  const data = asRecord(root?.data);
  const inner = asRecord(data?.data ?? data);
  if (!inner) return null;

  const paramsRaw = inner.params;
  const url = inner.url;
  if (!paramsRaw || typeof url !== "string" || !url || !isValidPaymentGatewayUrl(url)) return null;

  const paramsRec = asRecord(paramsRaw);
  if (!paramsRec) return null;

  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(paramsRec)) {
    fields[key] = stringifyField(value);
  }

  return { actionUrl: url, fields };
}

/** Parse `POST /payfort/vault-order` — `{ success, params, url }`. */
export function parsePayfortVaultResponse(
  body: unknown
): ({ success: true; redirect: PayfortRedirectPayload } | { success: false }) | null {
  const root = asRecord(body);
  const data = asRecord(root?.data);
  const inner = asRecord(data?.data ?? data);
  if (!inner) return null;

  if (inner.success === false) return { success: false };

  const paramsRaw = inner.params;
  const url = inner.url;
  if (!paramsRaw || typeof url !== "string" || !url || !isValidPaymentGatewayUrl(url)) {
    return { success: false };
  }

  const paramsRec = asRecord(paramsRaw);
  if (!paramsRec) return { success: false };

  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(paramsRec)) {
    fields[key] = stringifyField(value);
  }

  return { success: true, redirect: { actionUrl: url, fields } };
}
