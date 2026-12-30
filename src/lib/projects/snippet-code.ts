import type { BranchKey } from "./project-schema";

// SNIPPET CODE
// The highlighted code is by far the largest part of a project, and most visitors open only a few snippets. So the page
// leaves it out, and each project's code is a file of its own that the graph loads when the project is opened. The
// build and the browser both use what is here, so they agree on the address and on the names inside the file.

// The highlighted HTML of a project's snippets, by the name `snippetCodeKey` gives each one.
export type SnippetCode = Record<string, string>;

// A project may use the same snippet id in two branches, so the name holds the branch too.
export function snippetCodeKey(branch: BranchKey, snippetId: string): string {
  return `${branch}:${snippetId}`;
}

export function snippetCodeFile(projectId: string): string {
  return `${projectId}.json`;
}

// The file is made by the route in `src/app/snippets/`.
export function snippetCodePath(projectId: string): string {
  return `/snippets/${snippetCodeFile(projectId)}`;
}
