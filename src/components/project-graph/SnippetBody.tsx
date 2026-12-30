import type { SnippetNode } from "@/lib/graph/graph-types";
import type { SnippetView } from "@/lib/projects/project-types";
import { useSnippetCode, type LoadedCode } from "./use-snippet-code";

// The inside of a snippet's panel in the graph: the title, the explanation, the highlighted code and the file it
// comes from, linked to those exact lines on GitHub. The code scrolls inside the panel when it is taller or wider
// than the room the panel has.
export function SnippetBody({ node: { snippet, branchLabel, code } }: { node: SnippetNode }) {
  const loaded = useSnippetCode(code);
  return (
    <>
      <header className="flex flex-col gap-1.5">
        <p className="text-[0.7rem] font-semibold tracking-[0.18em] text-smoke/55 uppercase">{branchLabel}</p>
        <h2 className="text-base font-semibold tracking-tight">{snippet.title}</h2>
        <p className="text-sm leading-relaxed text-smoke/75">{snippet.explanation}</p>
      </header>
      <CodeExcerpt snippet={snippet} code={loaded} />
      <a
        href={snippet.permalink}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-xs break-all text-smoke/60 underline-offset-4 hover:text-smoke hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke"
      >
        {snippet.path}#L{snippet.lines.start}-L{snippet.lines.end}
        <span className="sr-only"> (opens the file on GitHub in a new tab)</span>
      </a>
    </>
  );
}

// The region can be focused, so the code can be scrolled with the keyboard.
function CodeExcerpt({ snippet, code }: { snippet: SnippetView; code: LoadedCode }) {
  return (
    <div
      role="region"
      aria-label={`Code from ${snippet.path}`}
      aria-busy={code === "loading"}
      tabIndex={0}
      className="min-h-0 flex-1 overflow-auto rounded-md bg-ink-deep text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-smoke/60 [&_pre]:w-max [&_pre]:min-w-full [&_pre]:p-4 [&_pre]:font-mono"
    >
      <CodeLines code={code} lineCount={snippet.lines.end - snippet.lines.start + 1} />
    </div>
  );
}

// The code is usually there before the panel opens. When it is not, blank lines keep its place, so the panel does not
// change its size when the code comes in. The highlighted HTML is made from the project data while the site is built, never
// from a visitor's input.
function CodeLines({ code, lineCount }: { code: LoadedCode; lineCount: number }) {
  if (code === "loading") return <pre aria-hidden="true">{"\n".repeat(lineCount)}</pre>;
  if (code === "failed") return <p className="p-4 text-smoke/75">The code could not be loaded. The link below opens it on GitHub.</p>;
  return <div dangerouslySetInnerHTML={{ __html: code.html }} />;
}
