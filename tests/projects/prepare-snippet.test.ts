import { describe, expect, it } from "vitest";
import { snippetPermalink } from "../../src/lib/projects/prepare-snippet";

describe("snippetPermalink", () => {
  it("links to the excerpt's lines in the file at the pinned commit", () => {
    const repo = { url: "https://github.com/owner/demo", commit: "0123456789abcdef0123456789abcdef01234567" };
    const link = snippetPermalink(repo, { path: "services/api/build.mjs", lines: { start: 20, end: 33 } });
    expect(link).toBe(
      "https://github.com/owner/demo/blob/0123456789abcdef0123456789abcdef01234567/services/api/build.mjs#L20-L33",
    );
  });
});
