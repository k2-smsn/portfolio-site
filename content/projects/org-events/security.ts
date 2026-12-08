import type { SnippetInput } from "@/lib/projects/project-schema";

// SECURITY SNIPPETS
// Signatures that prove who sent a request or a ticket, checked in constant time.
export const security = [
  {
    id: "webhook-signature",
    title: "Webhook signature check",
    explanation:
      "Every PayMongo webhook is checked with an HMAC-SHA256 over its timestamp and raw body before anything else runs. The signatures are compared in constant time, and test and live signatures are kept apart.",
    path: "services/api/src/lib/payments/paymongo-signature.ts",
    lines: { start: 20, end: 33 },
    language: "typescript",
    code: `export const computeSignature = (secret: string, timestamp: string, rawBody: string): string =>
  createHmac("sha256", secret).update(\`\${timestamp}.\${rawBody}\`).digest("hex");

// No timestamp tolerance on purpose. PayMongo retries a webhook that was not answered with a 2xx status, possibly much
// later, and processing is idempotent, so an old but genuine delivery is harmless.
export const verifyWebhookSignature = (p: { header: string | undefined; rawBody: string; secret: string; mode: SignatureMode }): boolean => {
  const parsed = parseSignatureHeader(p.header);
  if (!parsed || !p.secret) return false;
  const given = (p.mode === "test" ? parsed.te : parsed.li).toLowerCase();
  if (!given) return false;
  const expected = Buffer.from(computeSignature(p.secret, parsed.t, p.rawBody), "utf8");
  const actual = Buffer.from(given, "utf8");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};`,
  },
  {
    id: "signed-qr-tickets",
    title: "Signed QR tickets",
    explanation:
      "A ticket's QR code holds only random ids and an HMAC, so it carries no personal data and cannot be forged. A scanned code is capped in length and checked by shape before its signature is compared in constant time.",
    path: "services/api/src/lib/tickets/qr-code.ts",
    lines: { start: 37, end: 49 },
    language: "typescript",
    code: `// Reads a scanned code. Returns what it holds if, and only if, the signature was made with this system's key, otherwise null.
// The shape is checked first, then the signature is compared in constant time.
export const verifyTicketCode = (key: string, code: unknown): TicketCodeParts | null => {
  assertKey(key);
  if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) return null;
  const pieces = code.split(".");
  if (pieces.length !== 5) return null;
  const [version, eventId, userId, stamp, mac] = pieces as [string, string, string, string, string];
  if (version !== VERSION || !ID.test(eventId) || !ID.test(userId) || !STAMP.test(stamp) || !MAC.test(mac)) return null;
  const expected = macOf(key, \`\${version}.\${eventId}.\${userId}.\${stamp}\`);
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null; // both are 22 characters (MAC regex)
  return { eventId, userId, createdAtMs: parseInt(stamp, 36) };
};`,
  },
] satisfies [SnippetInput, SnippetInput];
