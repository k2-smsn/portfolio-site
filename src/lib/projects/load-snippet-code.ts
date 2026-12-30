import { projects } from "@content/projects";
import { highlightCode } from "./highlight-code";
import { checkProjects } from "./load-projects";
import { snippetCodeKey, type SnippetCode } from "./snippet-code";
import type { Project, Snippet } from "./project-schema";
import { BRANCHES } from "./project-types";

// Highlights every excerpt of one project. It runs only while the site is built.
export async function loadSnippetCode(projectId: string, rawProjects: readonly unknown[] = projects): Promise<SnippetCode> {
  const project = findProject(checkProjects(rawProjects), projectId);
  return Object.fromEntries(await Promise.all(keyedSnippets(project).map(highlightSnippet)));
}

function findProject(checked: Project[], projectId: string): Project {
  const project = checked.find(({ id }) => id === projectId);
  if (!project) throw new Error(`There is no project "${projectId}"`);
  return project;
}

type KeyedSnippet = { key: string; snippet: Snippet };

function keyedSnippets({ branches }: Project): KeyedSnippet[] {
  return BRANCHES.flatMap(({ key }) => branches[key].map((snippet) => ({ key: snippetCodeKey(key, snippet.id), snippet })));
}

async function highlightSnippet({ key, snippet }: KeyedSnippet): Promise<[string, string]> {
  return [key, await highlightCode(removeCommonIndent(snippet.code), snippet.language)];
}

// An excerpt taken from inside a function starts indented. The indent all its lines share is removed, so the panel
// shows the code from its left edge. Blank lines do not count towards the shared indent.
export function removeCommonIndent(code: string): string {
  const lines = code.split("\n");
  const indents = lines.filter((line) => line.trim() !== "").map((line) => line.length - line.trimStart().length);
  const shared = Math.min(...indents);
  return lines.map((line) => line.slice(shared)).join("\n");
}
