import type { SnippetInput } from "@/lib/projects/project-schema";

// SECURITY SNIPPETS
// Access tokens that can reach only the API, and QR tickets that cannot be forged.
export const security = [
  {
    id: "token-scope-trigger",
    title: "Tokens that only reach the API",
    explanation:
      "A Cognito trigger runs at every sign-in and token refresh and removes the self-service scope from the access token. Without it, a signed-in user could call DeleteUser or ChangePassword on Cognito directly and skip the API's rules, such as the refusal to delete the shared demo accounts.",
    path: "services/api/src/handlers/pre-token-generation.ts",
    lines: { start: 4, end: 16 },
    language: "typescript",
    code: `// Cognito runs this before it hands out tokens: at every sign-in and every token refresh. It removes the scope that lets a
// user change their own account straight through Cognito with an access token. Without it, a visitor signed in to a
// shared demo account could call DeleteUser, ChangePassword or GlobalSignOut on Cognito directly, around every rule of
// this API: delete-account refuses demo accounts and cleans up before it deletes anyone. The web app never needs the
// scope: it only refreshes and revokes its own tokens, which work without it. The API's authorizer checks the token's
// signature, issuer and app client, not its scopes.
export const handler = async (event: PreTokenGenerationV2TriggerEvent): Promise<PreTokenGenerationV2TriggerEvent> => {
  event.response = {
    ...event.response,
    claimsAndScopeOverrideDetails: { accessTokenGeneration: { scopesToSuppress: [SELF_SERVICE_SCOPE] } },
  };
  return event;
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
