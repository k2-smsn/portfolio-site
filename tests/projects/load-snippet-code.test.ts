import { describe, expect, it } from "vitest";
import { loadProjects } from "../../src/lib/projects/load-projects";
import { loadSnippetCode, removeCommonIndent } from "../../src/lib/projects/load-snippet-code";
import { snippetCodeKey } from "../../src/lib/projects/snippet-code";
import { validProject } from "./valid-project";

describe("loadSnippetCode", () => {
  it("holds the code of every snippet of every real project", async () => {
    for (const project of loadProjects()) {
      const keys = project.branches.flatMap(({ key, snippets }) => snippets.map((snippet) => snippetCodeKey(key, snippet.id)));
      expect(Object.keys(await loadSnippetCode(project.id))).toEqual(keys);
    }
  });

  it("highlights each excerpt as HTML in the site's colours", async () => {
    const code = await loadSnippetCode("demo", [validProject()]);
    expect(code["security:a"]).toMatch(/^<pre class="shiki smoke-on-ink"/);
    expect(code["security:a"]).toContain("#191b21");
  });

  it("highlights a Terraform excerpt", async () => {
    const project = validProject();
    project.branches.security[0] = { ...project.branches.security[0]!, language: "terraform", code: 'resource "aws_s3_bucket" "site" {\n  bucket = "demo"\n}' };
    const code = await loadSnippetCode("demo", [project]);
    expect(code["security:a"]).toMatch(/^<pre class="shiki smoke-on-ink"[\s\S]*aws_s3_bucket/);
  });

  it("refuses a project that does not exist", async () => {
    await expect(loadSnippetCode("missing", [validProject()])).rejects.toThrow('There is no project "missing"');
  });
});

describe("removeCommonIndent", () => {
  it("removes the indent every line shares and keeps the rest", () => {
    expect(removeCommonIndent("    a: {\n      b: 1,\n    },")).toBe("a: {\n  b: 1,\n},");
  });

  it("ignores blank lines when finding the shared indent", () => {
    expect(removeCommonIndent("  a;\n\n  b;")).toBe("a;\n\nb;");
  });

  it("leaves code that starts at the left edge alone", () => {
    expect(removeCommonIndent("a;\n  b;")).toBe("a;\n  b;");
  });
});
