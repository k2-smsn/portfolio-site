import { createHighlighter, createJavaScriptRegexEngine, type Highlighter } from "shiki";
import { codeTheme } from "./code-theme";
import type { Snippet } from "./project-schema";

// Highlights code as static HTML while the site is built, so no highlighting code is sent to the browser.
export async function highlightCode(code: string, language: Snippet["language"]): Promise<string> {
  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, { lang: language, theme: codeTheme.name! });
}

// Loading the grammars is slow, so one highlighter is made and shared by every snippet. The JavaScript regular
// expression engine is used because it needs no WebAssembly file at build time.
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  return (highlighterPromise ??= createHighlighter({
    themes: [codeTheme],
    langs: ["typescript", "javascript", "terraform"],
    engine: createJavaScriptRegexEngine(),
  }));
}
