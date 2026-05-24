function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function readPlainError(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "true" || trimmed === "false") return null;
  return trimmed;
}

/** Magento auth errors often use `{ error: "message", success: "false" }`. */
export function extractAuthErrorMessage(body: unknown): string | null {
  const root = asRecord(body);
  if (!root) return null;

  const data = asRecord(root.data);
  const nested = data ? (asRecord(data.data) ?? data) : null;

  // Do not treat `message` as an error — success responses use it too ("OTP sent", etc.).
  return (
    readPlainError(root.error) ||
    readPlainError(root.errormsg) ||
    (nested ? readPlainError(nested.error) || readPlainError(nested.errormsg) : null) ||
    (data ? readPlainError(data.error) || readPlainError(data.errormsg) : null) ||
    null
  );
}

/** Legacy auth responses often nest under `data` with string `"false"` / `"true"` success flags. */
export function parseAuthMutationMessage(body: unknown): {
  ok: boolean;
  message?: string;
} {
  const root = asRecord(body);
  if (!root) return { ok: false, message: "Unexpected response from server." };

  const data = asRecord(root.data) ?? root;
  const nested = asRecord(data.data) ?? data;

  const errormsg =
    readPlainError(nested.errormsg) ||
    readPlainError(data.errormsg) ||
    readPlainError(root.errormsg) ||
    readPlainError(root.error) ||
    readPlainError(nested.error) ||
    readPlainError(data.error) ||
    null;

  const successFlag = nested.success ?? data.success ?? root.success;
  if (successFlag === false || successFlag === "false") {
    return { ok: false, message: errormsg ?? "Request failed." };
  }

  if (errormsg && successFlag !== true && successFlag !== "true") {
    return { ok: false, message: errormsg };
  }

  const successmsg =
    (typeof nested.successmsg === "string" && nested.successmsg.trim()) ||
    (typeof data.successmsg === "string" && data.successmsg.trim()) ||
    (typeof root.message === "string" &&
    root.success !== "false" &&
    root.success !== false
      ? root.message.trim()
      : "") ||
    null;

  if (successFlag === true || successFlag === "true" || successmsg) {
    return { ok: true, message: successmsg || undefined };
  }

  if (errormsg) return { ok: false, message: errormsg };

  return { ok: true };
}

export function messageFromAuthApiResponse(
  res: { ok: boolean; body: unknown },
  fallback = "Request failed."
): string {
  return (
    extractAuthErrorMessage(res.body) ??
    parseAuthMutationMessage(res.body).message ??
    fallback
  );
}
