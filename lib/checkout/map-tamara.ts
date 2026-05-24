function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Legacy: `getTamaraSettings?.data?.data?.url`. */
export function parseTamaraOrderSettingsResponse(body: unknown): {
  redirectUrl: string | null;
  message: string | null;
} {
  const root = asRecord(body);
  if (!root) return { redirectUrl: null, message: null };

  const data = asRecord(root.data);
  const inner = asRecord(data?.data) ?? data;

  const url = inner?.url ?? inner?.checkout_url ?? inner?.redirect_url;
  if (typeof url === "string" && url.trim()) {
    return { redirectUrl: url.trim(), message: null };
  }

  const message =
    typeof inner?.message === "string"
      ? inner.message
      : typeof root.message === "string"
        ? root.message
        : typeof data?.message === "string"
          ? data.message
          : null;

  return { redirectUrl: null, message };
}

export function formatTamaraCheckoutError(
  message: string | null,
  minAmount: number,
  maxAmount: number
): string {
  if (message?.trim()) return message.trim();
  return `Tamara is not available for this order. Order total must be between ${minAmount} and ${maxAmount.toLocaleString()} SAR.`;
}
