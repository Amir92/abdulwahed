export type ParsedLoginPayload = {
  mage: string;
  customerId: string | number;
  storeId: string | number;
  email?: string;
  firstName?: string;
  lastName?: string;
};

export function parseLoginResponse(body: unknown): ParsedLoginPayload | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;

  const mage =
    (typeof root.token === "string" && root.token) ||
    (typeof root.mage === "string" && root.mage) ||
    null;

  const userRaw = root.user ?? root.data;
  const user =
    userRaw && typeof userRaw === "object" ? (userRaw as Record<string, unknown>) : null;

  if (!mage || !user) return null;

  const customerIdRaw = user.id ?? user.customer_id ?? user.customerId;
  const storeIdRaw = user.store_id ?? user.storeId ?? 1;

  if (customerIdRaw == null || customerIdRaw === "") return null;

  const customerId =
    typeof customerIdRaw === "string" || typeof customerIdRaw === "number"
      ? customerIdRaw
      : null;
  const storeId =
    typeof storeIdRaw === "string" || typeof storeIdRaw === "number" ? storeIdRaw : 1;

  if (customerId == null) return null;

  return {
    mage,
    customerId,
    storeId,
    email: typeof user.email === "string" ? user.email : undefined,
    firstName:
      typeof user.firstname === "string"
        ? user.firstname
        : typeof user.firstName === "string"
          ? user.firstName
          : undefined,
    lastName:
      typeof user.lastname === "string"
        ? user.lastname
        : typeof user.lastName === "string"
          ? user.lastName
          : undefined,
  };
}
