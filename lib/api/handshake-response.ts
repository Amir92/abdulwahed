export function extractHandshakeTokenFromBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;
  if (typeof root.token === "string" && root.token.length > 0) return root.token;

  const nested = root.data;
  if (nested && typeof nested === "object") {
    const t = (nested as Record<string, unknown>).token;
    if (typeof t === "string" && t.length > 0) return t;
  }

  return null;
}
