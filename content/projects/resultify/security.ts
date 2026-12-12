import type { SnippetInput } from "@/lib/projects/project-schema";

// SECURITY SNIPPETS
// A deploy role with no stored key that trusts one branch of one repository, and pages that escape every value they
// take from the model or the game data.
export const security = [
  {
    id: "github-oidc-role",
    title: "Keyless deploys through OpenID Connect",
    explanation:
      "GitHub Actions signs in to AWS with a short-lived OpenID Connect token, so no AWS key is stored anywhere. The role trusts only pushes to the main branch of this one repository, and its permissions cover only the site upload.",
    path: "infra/github.tf",
    lines: { start: 16, end: 36 },
    language: "terraform",
    code: `data "aws_iam_policy_document" "github_assume" {
  count = local.github_enabled ? 1 : 0

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github[0].arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:\${var.github_repository}:ref:refs/heads/main"]
    }
  }
}`,
  },
  {
    id: "escaped-page-tags",
    title: "Escaped page titles and share tags",
    explanation:
      "Each game page gets its own title and share tags, written from player names and the model's verdict. Every value is HTML escaped before it goes into the page, so no text from the game data or the model can add markup.",
    path: "pipeline/src/publish/page-head.ts",
    lines: { start: 67, end: 78 },
    language: "typescript",
    code: `function insertBeforeHeadEnd(html: string, tags: string[]): string {
  if (!HEAD_END.test(html)) throw new Error("The page template has no </head> tag.");
  return html.replace(HEAD_END, (_match, indent: string) => \`\${tags.map((tag) => \`\${indent}  \${tag}\\n\`).join("")}\${indent}</head>\`);
}

function metaTag(attribute: "name" | "property", key: string, content: string): string {
  return \`<meta \${attribute}="\${key}" content="\${escapeHtml(content)}" />\`;
}

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}`,
  },
] satisfies [SnippetInput, SnippetInput];
