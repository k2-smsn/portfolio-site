import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../../src/lib/projects/load-catalogue";
import { loadProjects } from "../../src/lib/projects/load-projects";
import { validMoreProject } from "./valid-more-project";

describe("loadCatalogue", () => {
  it("lists every real project, the ones in the graph last", () => {
    const graphIds = loadProjects().map((project) => project.id);
    const entries = loadCatalogue();
    expect(entries.slice(-graphIds.length).map((entry) => entry.id)).toEqual(graphIds);
    expect(entries.length).toBeGreaterThan(graphIds.length);
  });

  it("gives an entry only the links its project has", () => {
    const { liveUrl: _, ...codeOnly } = validMoreProject();
    const [entry] = loadCatalogue([codeOnly]);
    expect(entry!.links).toEqual({ github: "https://github.com/owner/listed", live: undefined });
  });

  it("gives a project from the graph its screenshot as its picture", () => {
    const [project] = loadProjects();
    const entry = loadCatalogue().find(({ id }) => id === project!.id);
    expect(entry!.picture).toEqual({ src: project!.screenshot, alt: `Screenshot of ${project!.title}` });
  });

  it("refuses a picture that is not in public", () => {
    const missing = { ...validMoreProject(), picture: { src: "/projects/missing.png", alt: "Nothing" } };
    expect(() => loadCatalogue([missing])).toThrow('Project "listed" has no picture at public/projects/missing.png');
  });

  it("names the entry and the field when the data is bad", () => {
    const broken = { ...validMoreProject(), githubUrl: "not a link" };
    expect(() => loadCatalogue([validMoreProject(), broken])).toThrow(/Entry 2 in content\/more-projects\.ts[\s\S]*githubUrl/);
  });

  it("refuses an id already used by a project in the graph", () => {
    const [first] = loadProjects();
    const repeated = { ...validMoreProject(), id: first!.id };
    expect(() => loadCatalogue([repeated])).toThrow(`Two projects share the id "${first!.id}"`);
  });
});
