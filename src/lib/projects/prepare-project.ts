import type { Project } from "./project-schema";
import { BRANCHES, type BranchView, type ProjectView } from "./project-types";
import { prepareSnippet } from "./prepare-snippet";

// Turns one checked project into what the page draws: its links and its branches in drawing order.
export function prepareProject(project: Project): ProjectView {
  return {
    id: project.id,
    title: project.title,
    summary: project.summary,
    screenshot: project.screenshot,
    stack: project.stack,
    links: projectLinks(project),
    branches: BRANCHES.map((branch) => prepareBranch(project, branch)),
  };
}

function prepareBranch(project: Project, branch: (typeof BRANCHES)[number]): BranchView {
  const snippets = project.branches[branch.key].map((snippet) => prepareSnippet(project.repo, snippet));
  return { key: branch.key, label: branch.label, snippets };
}

function projectLinks(project: Project): ProjectView["links"] {
  return { github: project.repo.url, live: project.liveUrl };
}
