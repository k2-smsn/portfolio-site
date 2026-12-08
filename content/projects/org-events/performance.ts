import type { SnippetInput } from "@/lib/projects/project-schema";

// PERFORMANCE SNIPPETS
// Small Lambda bundles for fast cold starts, and uploads that skip the API entirely.
export const performance = [
  {
    id: "lambda-bundles",
    title: "One small bundle per Lambda",
    explanation:
      "esbuild turns every handler into its own ES module bundle and leaves out the AWS SDK, because the Lambda runtime already has it. Small bundles keep cold starts fast.",
    path: "services/api/build.mjs",
    lines: { start: 1, end: 23 },
    language: "javascript",
    code: `import { build } from "esbuild";
import { readdirSync, rmSync } from "node:fs";

// Every .ts file in src/handlers is one Lambda and becomes one bundle.
const entryPoints = readdirSync("src/handlers")
  .filter((f) => f.endsWith(".ts"))
  .map((f) => \`src/handlers/\${f}\`);

// Start clean so a deleted handler can never leave a stale file behind.
rmSync("dist", { recursive: true, force: true });

await build({
  entryPoints,
  outbase: "src/handlers", // src/handlers/x.ts becomes dist/x.mjs
  outdir: "dist",
  outExtension: { ".js": ".mjs" }, // .mjs makes Lambda treat the file as an ES module
  bundle: true, // copy imported code (src/lib, zod) into each output file
  platform: "node",
  target: "node24",
  format: "esm",
  external: ["@aws-sdk/*"], // the Lambda runtime already provides AWS SDK v3
  logLevel: "info",
});`,
  },
  {
    id: "direct-s3-uploads",
    title: "Uploads straight to S3",
    explanation:
      "The API signs a SigV4 POST policy by hand that allows one exact key, one content type and a size range. The browser then uploads the image straight to S3, so files never pass through a Lambda.",
    path: "services/api/src/lib/images/s3-post-policy.ts",
    lines: { start: 53, end: 77 },
    language: "typescript",
    code: `  const fields: Record<string, string> = {
    key: input.key,
    "Content-Type": input.contentType,
    ...Object.fromEntries(Object.entries(input.metadata ?? {}).map(([name, value]) => [\`x-amz-meta-\${name}\`, value])),
    "x-amz-algorithm": "AWS4-HMAC-SHA256",
    "x-amz-credential": \`\${accessKeyId}/\${date}/\${input.region}/s3/aws4_request\`,
    "x-amz-date": xAmzDate,
    ...(sessionToken ? { "x-amz-security-token": sessionToken } : {}),
  };

  const policy = {
    expiration: expiresAt,
    conditions: [
      { bucket: input.bucket },
      ["content-length-range", 1, input.maxBytes],
      ...Object.entries(fields).map(([name, value]) => ({ [name]: value })),
    ],
  };
  const base64Policy = Buffer.from(JSON.stringify(policy), "utf8").toString("base64");

  return {
    url: \`https://\${input.bucket}.s3.\${input.region}.amazonaws.com/\`,
    fields: { ...fields, policy: base64Policy, "x-amz-signature": signPolicy(base64Policy, secretAccessKey, date, input.region) },
    expiresAt,
  };`,
  },
] satisfies [SnippetInput, SnippetInput];
