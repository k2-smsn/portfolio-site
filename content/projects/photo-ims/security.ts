import type { SnippetInput } from "@/lib/projects/project-schema";

// SECURITY SNIPPETS
// A payment webhook that trusts nothing it is sent, and a network where the API and the database each accept only
// the one caller they need.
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
    id: "closed-network",
    title: "API from CloudFront only, database from the API only",
    explanation:
      "The API server accepts HTTP only from CloudFront's origin-facing address list, and the database accepts MySQL only from the API's security group. There is no SSH; shell access goes through Session Manager.",
    path: "infra/terraform/network.tf",
    lines: { start: 27, end: 53 },
    language: "terraform",
    code: `resource "aws_vpc_security_group_ingress_rule" "api_http_from_cloudfront" {
  security_group_id = aws_security_group.api.id
  prefix_list_id    = data.aws_ec2_managed_prefix_list.cloudfront_origin.id
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
}

resource "aws_vpc_security_group_egress_rule" "api_all_out" {
  security_group_id = aws_security_group.api.id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

resource "aws_security_group" "db" {
  name        = "\${var.project}-db"
  description = "RDS: MySQL from the API instance only"
  vpc_id      = data.aws_vpc.default.id
}

resource "aws_vpc_security_group_ingress_rule" "db_from_api" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.api.id
  ip_protocol                  = "tcp"
  from_port                    = 3306
  to_port                      = 3306
}`,
  },
] satisfies [SnippetInput, SnippetInput];
