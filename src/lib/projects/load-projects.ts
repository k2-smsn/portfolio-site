import { existsSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { projects } from "@content/projects";
import { projectSchema, type Project } from "./project-schema";
import type { ProjectView } from "./project-types";
import { prepareProject } from "./prepare-project";

// Checks every project file and prepares it for the page. It runs only while the site is built, so a project with bad
// data, or a screenshot that is not in `public/`, fails the build with a message that names the project and the field.
export function loadProjects(rawProjects: readonly unknown[] = projects): ProjectView[] {
  return checkProjects(rawProjects).map(prepareProject);
}

export function checkProjects(rawProjects: readonly unknown[]): Project[] {
  const checked = rawProjects.map(parseProject);
  assertUniqueProjectIds(checked);
  checked.forEach((project) => assertPictureExists(project.id, project.screenshot));
  return checked;
}

function parseProject(raw: unknown, index: number): Project {
  const result = projectSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Project ${index + 1} has bad data:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export function assertUniqueProjectIds(checked: { id: string }[]): void {
  const ids = checked.map((project) => project.id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) throw new Error(`Two projects share the id "${repeated}"`);
}

// The build runs from the project's root, where `public/` is.
export function assertPictureExists(projectId: string, picture: string): void {
  const file = path.join(process.cwd(), "public", picture);
  if (!existsSync(file)) throw new Error(`Project "${projectId}" has no picture at public${picture}`);
}
