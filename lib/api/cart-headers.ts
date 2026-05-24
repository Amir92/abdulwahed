export type StorefrontCartAuth = {
  handshake: string;
  quote?: string;
  mage?: string;
};

export function buildStorefrontCartHeaders(auth: StorefrontCartAuth): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${auth.handshake}`,
  };

  if (auth.quote) {
    headers.quote = `Bearer ${auth.quote}`;
  }

  if (auth.mage) {
    headers.mage = `Bearer ${auth.mage}`;
  }

  return headers;
}
