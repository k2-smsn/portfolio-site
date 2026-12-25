import { describe, expect, it } from "vitest";
import { moreProjectSchema } from "../../src/lib/projects/project-schema";
import { validMoreProject } from "./valid-more-project";

function passes(project: unknown): boolean {
  return moreProjectSchema.safeParse(project).success;
}

describe("moreProjectSchema", () => {
  it("accepts a project with both links, or only one of them", () => {
    const { githubUrl, liveUrl, ...details } = validMoreProject();
    expect(passes({ ...details, githubUrl, liveUrl })).toBe(true);
    expect(passes({ ...details, githubUrl })).toBe(true);
    expect(passes({ ...details, liveUrl })).toBe(true);
  });

  it("refuses a project with no link at all", () => {
    const { githubUrl: _github, liveUrl: _live, ...details } = validMoreProject();
    expect(passes(details)).toBe(false);
  });

  it("refuses a live site that is not https and a repository that is not on GitHub", () => {
    expect(passes({ ...validMoreProject(), liveUrl: "http://listed.example.com" })).toBe(false);
    expect(passes({ ...validMoreProject(), githubUrl: "https://gitlab.com/owner/listed" })).toBe(false);
  });

  it("refuses a project with no picture, one outside public/projects, or one that does not say what it shows", () => {
    const { picture, ...details } = validMoreProject();
    expect(passes(details)).toBe(false);
    expect(passes({ ...details, picture: { ...picture, src: "https://example.com/listed.png" } })).toBe(false);
    expect(passes({ ...details, picture: { ...picture, alt: "" } })).toBe(false);
  });

  it("refuses a missing summary and an empty stack", () => {
    expect(passes({ ...validMoreProject(), summary: "" })).toBe(false);
    expect(passes({ ...validMoreProject(), stack: [] })).toBe(false);
  });
});
