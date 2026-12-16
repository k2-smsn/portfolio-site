import type { SnippetInput } from "@/lib/projects/project-schema";

// PERFORMANCE SNIPPETS
// Large photo files that never pass through the API, and one CloudFront address that caches the public catalog at
// the edge and forwards the rest of the API.
export const performance = [
  {
    id: "direct-s3-uploads",
    title: "Size-bound photo uploads straight to S3",
    explanation:
      "The photographer's browser uploads the delivery ZIP straight to S3, so gigabytes of photos never stream through the API server. The signed URL covers the declared size, so S3 refuses a larger file, and a tag lets the bucket remove uploads that were never accepted.",
    path: "backend/src/lib/storage/s3-driver.ts",
    lines: { start: 12, end: 32 },
    language: "typescript",
    code: `// S3 STORAGE
// The declared size goes into the presigned PUT as Content-Length, which the URL's signature covers, so S3 refuses
// a body of any other size (SignatureDoesNotMatch) and an upload link cannot carry a larger file. The API still
// checks the stored object's size before it accepts a delivery. The upload is also tagged \`upload=pending\` through
// the signed query, so the browser sends nothing extra and cannot pick another tag; accepting a delivery retags it
// \`upload=accepted\`, and the bucket's lifecycle rule removes files still pending after two days. The bucket's CORS
// rules must allow PUT from the site's origin.

let client: S3Client | undefined;

export const s3Driver: StorageDriver = {
  async uploadUrl(key, sizeBytes, expiresSeconds) {
    const command = new PutObjectCommand({
      Bucket: bucket(),
      Key: key,
      ContentType: "application/zip",
      ContentLength: sizeBytes,
      Tagging: "upload=pending",
    });
    return getSignedUrl(s3(), command, { expiresIn: expiresSeconds });
  },`,
  },
  {
    id: "edge-cache-behaviours",
    title: "Public catalog cached at the edge, private API never",
    explanation:
      "The public catalog is cached at the edge for a minute with no cookies in the cache key, so a cached answer never belongs to one visitor. Every other API call goes to the server uncached on the same address as the app, so the browser makes no cross-origin preflight requests.",
    path: "infra/terraform/cloudfront.tf",
    lines: { start: 185, end: 204 },
    language: "terraform",
    code: `  ordered_cache_behavior {
    path_pattern           = "/api/catalog/*"
    target_origin_id       = "api"
    viewer_protocol_policy = "https-only"
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = aws_cloudfront_cache_policy.public_api.id
    compress               = true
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
