import { z } from "zod";
import { moreProjects } from "@content/more-projects";
import { assertPictureExists, assertUniqueProjectIds, loadProjects } from "./load-projects";
import { moreProjectSchema, type MoreProject } from "./project-schema";
import type { CatalogueEntry, ProjectView } from "./project-types";

// Every project for the page of all projects: first the ones listed only there, then the ones in the graph, which the
// home page already shows. It runs only while the site is built, so bad data, or a picture that is not in `public/`,
// fails the build with a message that names the project and the field.
export async function loadCatalogue(rawMoreProjects: readonly unknown[] = moreProjects): Promise<CatalogueEntry[]> {
  const graphProjects = await loadProjects();
  const listedProjects = rawMoreProjects.map(parseMoreProject);
  listedProjects.forEach((project) => assertPictureExists(project.id, project.picture.src));
  const entries = [...listedProjects.map(entryFromList), ...graphProjects.map(entryFromGraph)];
  assertUniqueProjectIds(entries);
  return entries;
}

function parseMoreProject(raw: unknown, index: number): MoreProject {
  const result = moreProjectSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Entry ${index + 1} in content/more-projects.ts has bad data:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

function entryFromGraph({ id, title, summary, screenshot, stack, links }: ProjectView): CatalogueEntry {
  const picture = { src: screenshot, alt: `Screenshot of ${title}` };
  return { id, title, summary, picture, stack, links, inGraph: true };
}

function entryFromList({ githubUrl, liveUrl, ...details }: MoreProject): CatalogueEntry {
  return { ...details, links: { github: githubUrl, live: liveUrl }, inGraph: false };
}
