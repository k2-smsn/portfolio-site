import { describe, expect, it } from "vitest";
import { removeCommonIndent, snippetPermalink } from "../../src/lib/projects/prepare-snippet";

describe("snippetPermalink", () => {
  it("links to the excerpt's lines in the file at the pinned commit", () => {
    const repo = { url: "https://github.com/owner/demo", commit: "0123456789abcdef0123456789abcdef01234567" };
    const link = snippetPermalink(repo, { path: "services/api/build.mjs", lines: { start: 20, end: 33 } });
    expect(link).toBe(
      "https://github.com/owner/demo/blob/0123456789abcdef0123456789abcdef01234567/services/api/build.mjs#L20-L33",
    );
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
