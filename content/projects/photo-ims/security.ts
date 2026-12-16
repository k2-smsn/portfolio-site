import type { SnippetInput } from "@/lib/projects/project-schema";

// SECURITY SNIPPETS
// A payment webhook that trusts nothing it is sent, and an API server that answers only this site's CloudFront
// distribution.
export const security = [
  {
    id: "signed-payment-webhook",
    title: "A payment webhook that trusts nothing",
    explanation:
      "The PayMongo signature is checked on the raw request bytes before any JSON is parsed, and the paid session is then fetched from PayMongo itself, so a forged or altered event can never mark an invoice paid.",
    path: "backend/src/modules/payments/webhook-routes.ts",
    lines: { start: 15, end: 32 },
    language: "typescript",
    code: `webhooksRouter.post("/paymongo", express.raw({ type: "*/*", limit: "1mb" }), async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (!isValidSignature(rawBody, req.header("Paymongo-Signature"), getConfig().PAYMONGO_WEBHOOK_SECRET)) {
    throw new AppError(401, "INVALID_SIGNATURE", "The webhook signature is not valid");
  }
  const payload = parseJson(rawBody);
  const event = usesFakePaymongo()
    ? readPaidEvent(payload)
    : await confirmPaidEvent(payload, retrieveCheckoutSession);
  if (!event) {
    logDelivery(payload, \`ignored, fields \${JSON.stringify(describeShape(payload))}\`);
    res.json({ received: true, handled: false });
    return;
  }
  const outcome = await recordPaidCheckout(event);
  logDelivery(payload, \`\${outcome} for payment session \${event.checkoutSessionId}\`);
  res.json({ received: true, outcome });
});`,
  },
  {
    id: "origin-secret",
    title: "An API server that answers only this site",
    explanation:
      "The server's firewall admits only CloudFront's addresses, but every CloudFront distribution shares them. So this distribution adds a random 64-character secret header to each API request, and Nginx refuses any request without it, even one sent through someone else's distribution.",
    path: "infra/terraform/cloudfront.tf",
    lines: { start: 149, end: 168 },
    language: "terraform",
    code: `  origin {
    origin_id   = "api"
    domain_name = aws_eip.api.public_dns

    custom_header {
      name  = "X-Origin-Verify"
      value = random_password.origin_verify.result
    }

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "http-only"
      origin_ssl_protocols   = ["TLSv1.2"]
      origin_read_timeout    = 60
      # Keeps the connection to the API server open between requests for a minute instead of five seconds, so a
      # visitor who pauses does not wait for a new connection across the ocean on the next click.
      origin_keepalive_timeout = 60
    }
  }`,
  },
] satisfies [SnippetInput, SnippetInput];
