import { snippetCodePath, type SnippetCode } from "@/lib/projects/snippet-code";

// SNIPPET CODE FILES
// Each project's code file is fetched once and kept for the rest of the visit.

const requests = new Map<string, Promise<SnippetCode>>();
const files = new Map<string, SnippetCode>();

// The file when it has already come in, so a panel can show its code from the start.
export function loadedSnippetCode(projectId: string): SnippetCode | null {
  return files.get(projectId) ?? null;
}

// A failed request is forgotten, so the next one tries again.
export function fetchSnippetCode(projectId: string): Promise<SnippetCode> {
  const request = requests.get(projectId) ?? requestFile(projectId);
  requests.set(projectId, request);
  request.catch(() => requests.delete(projectId));
  return request;
}

async function requestFile(projectId: string): Promise<SnippetCode> {
  const response = await fetch(snippetCodePath(projectId));
  if (!response.ok) throw new Error(`The code of "${projectId}" answered with status ${response.status}`);
  const file: SnippetCode = await response.json();
  files.set(projectId, file);
  return file;
}
