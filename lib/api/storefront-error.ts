function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/** Legacy axios error shape: `error.error.message` on failed coupon apply. */
export function extractStorefrontMutationError(body: unknown): string | null {
  const root = asRecord(body);
  if (!root) return null;

  if (root.error === true || root.success === false) {
    if (typeof root.errmsg === "string" && root.errmsg.trim()) return root.errmsg.trim();
    if (typeof root.message === "string" && root.message.trim()) return root.message.trim();
  }

  const error = asRecord(root.error);
  if (error) {
    const nested = asRecord(error.error);
    if (typeof nested?.message === "string" && nested.message.trim()) {
      return nested.message.trim();
    }
    if (typeof error.message === "string" && error.message.trim()) {
      return error.message.trim();
    }
  }

  const data = asRecord(root.data);
  if (data?.error === true) {
    if (typeof data.errmsg === "string" && data.errmsg.trim()) return data.errmsg.trim();
    if (typeof data.message === "string" && data.message.trim()) return data.message.trim();
  }

  return null;
}

/** Best-effort message from failed cart fetch / generic API errors. */
export function extractStorefrontErrorMessage(body: unknown): string | null {
  return extractStorefrontMutationError(body);
}

export function extractStorefrontSuccessMessage(body: unknown): string | null {
  const root = asRecord(body);
  if (!root) return null;

  if (typeof root.message === "string" && root.message.trim()) {
    return root.message.trim();
  }

  const data = asRecord(root.data);
  if (data && typeof data.message === "string" && data.message.trim()) {
    return data.message.trim();
  }

  return null;
}

export function isStorefrontMutationSuccess(body: unknown): boolean {
  const root = asRecord(body);
  if (!root) return false;
  if (extractStorefrontMutationError(body)) return false;

  const data = asRecord(root.data);
  if (data?.data === true || data?.success === true) return true;
  if (root.success === true) return true;

  return Boolean(extractStorefrontSuccessMessage(body));
}
