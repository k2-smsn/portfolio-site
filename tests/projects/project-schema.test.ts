import { describe, expect, it } from "vitest";
import { MAX_EXCERPT_LINES, projectSchema } from "../../src/lib/projects/project-schema";
import { validProject } from "./valid-project";

function fails(project: unknown): boolean {
  return !projectSchema.safeParse(project).success;
}

describe("projectSchema", () => {
  it("accepts a complete project", () => {
    expect(projectSchema.safeParse(validProject()).success).toBe(true);
  });

  it("refuses a project without its GitHub repository", () => {
    const { repo: _, ...project } = validProject();
    expect(fails(project)).toBe(true);
  });

  it("refuses a project without its live site", () => {
    const { liveUrl: _, ...project } = validProject();
    expect(fails(project)).toBe(true);
  });

  it("refuses a live site that is not https", () => {
    expect(fails({ ...validProject(), liveUrl: "http://demo.example.com" })).toBe(true);
  });

  it("refuses a repository that is not on GitHub", () => {
    const project = validProject();
    expect(fails({ ...project, repo: { ...project.repo, url: "https://gitlab.com/owner/demo" } })).toBe(true);
  });

  it("refuses a short commit hash", () => {
    const project = validProject();
    expect(fails({ ...project, repo: { ...project.repo, commit: "0123456" } })).toBe(true);
  });

  it("refuses a branch with 1 snippet", () => {
    const project = validProject();
    project.branches.security = [project.branches.security[0]!];
    expect(fails(project)).toBe(true);
  });

  it("refuses a branch with 3 snippets", () => {
    const project = validProject();
    project.branches.performance.push({ ...project.branches.performance[0]!, id: "z" });
    expect(fails(project)).toBe(true);
  });

  it("refuses a project missing a branch", () => {
    const project = validProject();
    const { systemDesign: _, ...branches } = project.branches;
    expect(fails({ ...project, branches })).toBe(true);
  });

  it("refuses two snippets with the same id", () => {
    const project = validProject();
    project.branches.performance[0]!.id = "a";
    expect(fails(project)).toBe(true);
  });

  it("refuses code that does not fit its line range", () => {
    const project = validProject();
    project.branches.security[0]!.lines = { start: 10, end: 20 };
    expect(fails(project)).toBe(true);
  });

  it("refuses an end line before the start line", () => {
    const project = validProject();
    project.branches.security[0]!.lines = { start: 12, end: 10 };
    expect(fails(project)).toBe(true);
  });

  it("refuses an excerpt longer than a card holds", () => {
    const project = validProject();
    const lineCount = MAX_EXCERPT_LINES + 1;
    project.branches.security[0]!.code = Array.from({ length: lineCount }, () => "x;").join("\n");
    project.branches.security[0]!.lines = { start: 1, end: lineCount };
    expect(fails(project)).toBe(true);
  });

  it("refuses an explanation of 3 sentences", () => {
    const project = validProject();
    project.branches.security[0]!.explanation = "One. Two. Three.";
    expect(fails(project)).toBe(true);
  });

  it("refuses a path that leaves the repository", () => {
    const project = validProject();
    project.branches.security[0]!.path = "../secrets.ts";
    expect(fails(project)).toBe(true);
  });

  it("refuses a language without a grammar", () => {
    const project = validProject();
    project.branches.security[0]!.language = "cobol";
    expect(fails(project)).toBe(true);
  });

  it("refuses a screenshot outside public/projects", () => {
    expect(fails({ ...validProject(), screenshot: "/elsewhere/demo.png" })).toBe(true);
    expect(fails({ ...validProject(), screenshot: "https://example.com/demo.png" })).toBe(true);
  });

  it("refuses a screenshot that is not an image", () => {
    expect(fails({ ...validProject(), screenshot: "/projects/demo.pdf" })).toBe(true);
  });

  it("refuses a project with no stack, or one too long to show", () => {
    expect(fails({ ...validProject(), stack: [] })).toBe(true);
    expect(fails({ ...validProject(), stack: Array.from({ length: 13 }, (_, index) => `Tool ${index}`) })).toBe(true);
  });
});
