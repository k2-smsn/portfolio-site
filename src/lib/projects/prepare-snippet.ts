import type { Project, Snippet } from "./project-schema";
import type { SnippetView } from "./project-types";
import { highlightCode } from "./highlight-code";

// Turns one checked snippet into a card's content: the permalink to its lines on GitHub and the highlighted excerpt.
export async function prepareSnippet(repo: Project["repo"], snippet: Snippet): Promise<SnippetView> {
  const permalink = snippetPermalink(repo, snippet);
  const code = removeCommonIndent(snippet.code);
  const html = await highlightCode(code, snippet.language);
  const { id, title, explanation, path, lines, language } = snippet;
  return { id, title, explanation, path, lines, language, permalink, html };
}

// The file at the pinned commit with the excerpt's lines marked, such as
// `https://github.com/owner/repo/blob/<commit>/build.mjs#L1-L23`.
export function snippetPermalink(repo: Project["repo"], snippet: Pick<Snippet, "path" | "lines">): string {
  return `${repo.url}/blob/${repo.commit}/${snippet.path}#L${snippet.lines.start}-L${snippet.lines.end}`;
}

// An excerpt taken from inside a function starts indented. The indent all its lines share is removed, so the card
// shows the code from its left edge. Blank lines do not count towards the shared indent.
export function removeCommonIndent(code: string): string {
  const lines = code.split("\n");
  const indents = lines.filter((line) => line.trim() !== "").map((line) => line.length - line.trimStart().length);
  const shared = Math.min(...indents);
  return lines.map((line) => line.slice(shared)).join("\n");
}
