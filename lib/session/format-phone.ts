/** Normalize Saudi mobile for legacy APIs (`00966…` or digits only). */
export function formatMobileForApi(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("966") ? digits.slice(3) : digits;
  const nine = local.slice(-9);
  if (nine.length < 9) return digits;
  return `00966${nine}`;
}
