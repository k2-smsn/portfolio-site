import { describe, expect, it } from "vitest";
import { loadProjects } from "../../src/lib/projects/load-projects";
import { validProject } from "./valid-project";

describe("loadProjects", () => {
  it("loads every real project in content/projects", async () => {
    const projects = await loadProjects();
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.branches.map((branch) => branch.label)).toEqual(["Security", "Performance", "System design"]);
      expect(project.branches.every((branch) => branch.snippets.length === 2)).toBe(true);
    }
  });

  it("highlights each excerpt as HTML in the site's colours", async () => {
    const [project] = await loadProjects([validProject()]);
    const html = project!.branches[0]!.snippets[0]!.html;
    expect(html).toMatch(/^<pre class="shiki smoke-on-ink"/);
    expect(html).toContain("#191b21");
  });

  it("highlights a Terraform excerpt", async () => {
    const project = validProject();
    project.branches.security[0] = { ...project.branches.security[0]!, language: "terraform", code: 'resource "aws_s3_bucket" "site" {\n  bucket = "demo"\n}' };
    const [prepared] = await loadProjects([project]);
    expect(prepared!.branches[0]!.snippets[0]!.html).toMatch(/^<pre class="shiki smoke-on-ink"[\s\S]*aws_s3_bucket/);
  });

  it("names the project and the field when the data is bad", async () => {
    const broken = { ...validProject(), liveUrl: "not a link" };
    await expect(loadProjects([broken])).rejects.toThrow(/Project 1 has bad data[\s\S]*liveUrl/);
  });

  it("refuses two projects with the same id", async () => {
    await expect(loadProjects([validProject(), validProject()])).rejects.toThrow('Two projects share the id "demo"');
  });

  it("refuses a screenshot that is not in public", async () => {
    const missing = { ...validProject(), screenshot: "/projects/missing.png" };
    await expect(loadProjects([missing])).rejects.toThrow('Project "demo" has no screenshot at public/projects/missing.png');
  });
});
