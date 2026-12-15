import type { SnippetInput } from "@/lib/projects/project-schema";

// PERFORMANCE SNIPPETS
// Large photo files that never pass through the API, and one CloudFront address that caches the app and forwards the
// API.
export const performance = [
  {
    id: "direct-s3-uploads",
    title: "Photo uploads straight to S3",
    explanation:
      "The photographer's browser uploads the delivery ZIP straight to S3 through a signed URL that lasts an hour, issued after an ownership and size check, so gigabytes of photos never stream through the API server.",
    path: "backend/src/modules/deliveries/submit-service.ts",
    lines: { start: 31, end: 49 },
    language: "typescript",
    code: `export async function createUploadTicket(
  auth: AuthContext,
  transactionId: number,
  fileName: string,
  size: number,
): Promise<UploadTicket> {
  const job = await findJob(getPool(), transactionId);
  assertOwnSubmittableJob(auth, job);
  if (!fileName.toLowerCase().endsWith(".zip"))
    throw new AppError(400, "ZIP_ONLY", "Deliveries must be one .zip file");
  const maxBytes = await maxUploadBytes(getPool());
  if (size > maxBytes) throw tooLarge(maxBytes);
  const storageKey = newDeliveryKey(transactionId, fileName);
  return {
    uploadUrl: await getStorage().uploadUrl(storageKey, maxBytes, UPLOAD_LINK_SECONDS),
    storageKey,
    maxBytes,
  };
}`,
  },
  {
    id: "edge-cache-behaviours",
    title: "Cached app and uncached API on one address",
    explanation:
      "CloudFront caches and compresses the React build at the edge, while `/api/*` goes to the server uncached on the same address, so the browser makes no cross-origin preflight requests and the session cookie stays first-party.",
    path: "infra/terraform/cloudfront.tf",
    lines: { start: 103, end: 127 },
    language: "terraform",
    code: `  default_cache_behavior {
    target_origin_id           = "frontend"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id
    compress                   = true

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa_routes.arn
    }
  }

  ordered_cache_behavior {
    path_pattern             = "/api/*"
    target_origin_id         = "api"
    viewer_protocol_policy   = "https-only"
    allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods           = ["GET", "HEAD"]
    cache_policy_id          = data.aws_cloudfront_cache_policy.disabled.id
    origin_request_policy_id = data.aws_cloudfront_origin_request_policy.all_except_host.id
    compress                 = true
  }`,
  },
] satisfies [SnippetInput, SnippetInput];
