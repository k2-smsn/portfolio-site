import type { Project, Snippet } from "./project-schema";
import type { SnippetView } from "./project-types";

// Turns one checked snippet into what the page shows of it, with the permalink to its lines on GitHub. Its code is not
// in here, see `snippet-code.ts`.
export function prepareSnippet(repo: Project["repo"], snippet: Snippet): SnippetView {
  const { id, title, explanation, path, lines } = snippet;
  return { id, title, explanation, path, lines, permalink: snippetPermalink(repo, snippet) };
}

// The file at the pinned commit with the excerpt's lines marked, such as
// `https://github.com/owner/repo/blob/<commit>/build.mjs#L1-L23`.
export function snippetPermalink(repo: Project["repo"], snippet: Pick<Snippet, "path" | "lines">): string {
  return `${repo.url}/blob/${repo.commit}/${snippet.path}#L${snippet.lines.start}-L${snippet.lines.end}`;
}
