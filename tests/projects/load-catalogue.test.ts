import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../../src/lib/projects/load-catalogue";
import { loadProjects } from "../../src/lib/projects/load-projects";
import { validMoreProject } from "./valid-more-project";

describe("loadCatalogue", () => {
  it("lists every real project, the ones in the graph last", async () => {
    const graphIds = (await loadProjects()).map((project) => project.id);
    const entries = await loadCatalogue();
    expect(entries.slice(-graphIds.length).map((entry) => entry.id)).toEqual(graphIds);
    expect(entries.length).toBeGreaterThan(graphIds.length);
  });

  it("marks only the projects in the graph as being in it", async () => {
    const graphIds = (await loadProjects()).map((project) => project.id);
    const marked = (await loadCatalogue()).filter((entry) => entry.inGraph);
    expect(marked.map((entry) => entry.id)).toEqual(graphIds);
  });

  it("gives an entry only the links its project has", async () => {
    const { liveUrl: _, ...codeOnly } = validMoreProject();
    const [entry] = await loadCatalogue([codeOnly]);
    expect(entry!.links).toEqual({ github: "https://github.com/owner/listed", live: undefined });
  });

  it("gives a project from the graph its screenshot as its picture", async () => {
    const [project] = await loadProjects();
    const entry = (await loadCatalogue()).find(({ id }) => id === project!.id);
    expect(entry!.picture).toEqual({ src: project!.screenshot, alt: `Screenshot of ${project!.title}` });
  });

  it("refuses a picture that is not in public", async () => {
    const missing = { ...validMoreProject(), picture: { src: "/projects/missing.png", alt: "Nothing" } };
    await expect(loadCatalogue([missing])).rejects.toThrow('Project "listed" has no picture at public/projects/missing.png');
  });

  it("names the entry and the field when the data is bad", async () => {
    const broken = { ...validMoreProject(), githubUrl: "not a link" };
    await expect(loadCatalogue([validMoreProject(), broken])).rejects.toThrow(/Entry 2 in content\/more-projects\.ts[\s\S]*githubUrl/);
  });

  it("refuses an id already used by a project in the graph", async () => {
    const [first] = await loadProjects();
    const repeated = { ...validMoreProject(), id: first!.id };
    await expect(loadCatalogue([repeated])).rejects.toThrow(`Two projects share the id "${first!.id}"`);
  });
});
