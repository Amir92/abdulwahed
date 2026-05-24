/** Map Magento / legacy API labels to customer-friendly copy. */
const API_MESSAGE_OVERRIDES: Record<string, string> = {
  "email reset token": "We sent a verification code to your email.",
  "forget password": "Your password has been updated. You can sign in now.",
  "forgot password": "Your password has been updated. You can sign in now.",
  "user logged in succesfully": "Signed in successfully.",
  "user logged in successfully": "Signed in successfully.",
};

function isTechnicalLabel(message: string): boolean {
  const lower = message.trim().toLowerCase();
  if (API_MESSAGE_OVERRIDES[lower]) return true;
  if (/^(email reset token|forget password|forgot password)$/i.test(message.trim())) {
    return true;
  }
  return false;
}

export function toUserAuthMessage(apiMessage: string | undefined | null, fallback: string): string {
  const trimmed = apiMessage?.trim();
  if (!trimmed) return fallback;

  const lower = trimmed.toLowerCase();
  if (API_MESSAGE_OVERRIDES[lower]) return API_MESSAGE_OVERRIDES[lower];

  if (isTechnicalLabel(trimmed)) return fallback;

  return trimmed;
}
