import { z } from "zod";
import { projects } from "@content/projects";
import { projectSchema, type Project } from "./project-schema";
import type { ProjectView } from "./project-types";
import { prepareProject } from "./prepare-project";

// Checks every project file and prepares it for the page. It runs only while the site is built, so a project with bad
// data fails the build with a message that names the project and the field.
export async function loadProjects(rawProjects: readonly unknown[] = projects): Promise<ProjectView[]> {
  const checked = rawProjects.map(parseProject);
  assertUniqueProjectIds(checked);
  return Promise.all(checked.map(prepareProject));
}

function parseProject(raw: unknown, index: number): Project {
  const result = projectSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Project ${index + 1} has bad data:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

function assertUniqueProjectIds(checked: Project[]): void {
  const ids = checked.map((project) => project.id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) throw new Error(`Two projects share the id "${repeated}"`);
}
