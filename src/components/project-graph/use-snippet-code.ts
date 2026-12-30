import { useEffect, useState } from "react";
import type { CodePlace } from "@/lib/graph/graph-types";
import type { SnippetCode } from "@/lib/projects/snippet-code";
import { fetchSnippetCode, loadedSnippetCode } from "./snippet-code-files";

export type LoadedCode = { html: string } | "loading" | "failed";

// The highlighted code of the snippet at a place, which is there from the start when its project's file has already come in.
export function useSnippetCode({ projectId, key }: CodePlace): LoadedCode {
  const [code, setCode] = useState<LoadedCode>(() => startingCode(projectId, key));

  useEffect(() => {
    let current = true;
    const show = (next: LoadedCode) => current && setCode(next);
    fetchSnippetCode(projectId).then(
      (file) => show(codeIn(file, key)),
      () => show("failed"),
    );
    return () => {
      current = false;
    };
  }, [projectId, key]);

  return code;
}

function startingCode(projectId: string, key: string): LoadedCode {
  const file = loadedSnippetCode(projectId);
  return file ? codeIn(file, key) : "loading";
}

// A page from before an update of the site can ask for a snippet that the new file does not have.
function codeIn(file: SnippetCode, key: string): LoadedCode {
  const html = file[key];
  return html === undefined ? "failed" : { html };
}
