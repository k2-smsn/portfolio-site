import { describe, expect, it } from "vitest";
import { loadProjects } from "../../src/lib/projects/load-projects";
import { validProject } from "./valid-project";

describe("loadProjects", () => {
  it("loads every real project in content/projects", () => {
    const projects = loadProjects();
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.branches.map((branch) => branch.label)).toEqual(["Security", "Performance", "System design"]);
      expect(project.branches.every((branch) => branch.snippets.length === 2)).toBe(true);
    }
  });

  it("leaves the code out of what the page gets", () => {
    const [project] = loadProjects([validProject()]);
    expect(JSON.stringify(project)).not.toContain("return 1;");
  });

  it("names the project and the field when the data is bad", () => {
    const broken = { ...validProject(), liveUrl: "not a link" };
    expect(() => loadProjects([broken])).toThrow(/Project 1 has bad data[\s\S]*liveUrl/);
  });

  it("refuses two projects with the same id", () => {
    expect(() => loadProjects([validProject(), validProject()])).toThrow('Two projects share the id "demo"');
  });

  it("refuses a screenshot that is not in public", () => {
    const missing = { ...validProject(), screenshot: "/projects/missing.png" };
    expect(() => loadProjects([missing])).toThrow('Project "demo" has no picture at public/projects/missing.png');
  });
});
