import type { ThemeRegistration } from "shiki";

// CODE COLOURS
// Code is coloured with the same dry retro hues as the graph's nodes in `src/app/globals.css`, so the snippets match the
// graph. Keywords are yellow and bold, function names cyan, type names and Terraform block types pink, strings and
// Terraform block labels peach, and numbers and constants orange. Terraform attribute names are cyan, as they are the
// names a reader looks for in a block. Plain code is a little softer than full smoke, punctuation softer still, and
// comments fade back the most and are set in italics.

const SMOKE = "#f2f2ef";
const INK_DEEP = "#191b21";

const YELLOW = "#e3cf7a";
const CYAN = "#72c4d0";
const PINK = "#d3abd3";
const PEACH = "#d6aca5";
const ORANGE = "#d9ab70";

// A two digit hex alpha for an opacity between 0 and 1, added after the six digit colour.
function smoke(opacity: number): string {
  return `${SMOKE}${Math.round(opacity * 255).toString(16).padStart(2, "0")}`;
}

// A more specific scope wins over a shorter one, so `keyword.other.interpolation` takes the punctuation colour even
// though it also starts with `keyword`.
export const codeTheme: ThemeRegistration = {
  name: "smoke-on-ink",
  type: "dark",
  colors: {
    "editor.background": INK_DEEP,
    "editor.foreground": smoke(0.86),
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: smoke(0.5), fontStyle: "italic" },
    },
    {
      scope: ["keyword", "storage", "storage.type", "storage.modifier", "keyword.control", "keyword.operator.new", "keyword.operator.expression"],
      settings: { foreground: YELLOW, fontStyle: "bold" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function", "variable.other.readwrite.hcl"],
      settings: { foreground: CYAN },
    },
    {
      scope: ["entity.name.type", "support.type", "support.class"],
      settings: { foreground: PINK },
    },
    {
      scope: ["string", "string.template", "punctuation.definition.string", "variable.other.enummember.hcl"],
      settings: { foreground: PEACH },
    },
    {
      scope: ["constant.numeric", "constant.language", "support.constant"],
      settings: { foreground: ORANGE },
    },
    {
      scope: ["punctuation", "meta.brace", "keyword.operator", "punctuation.definition.template-expression", "keyword.other.interpolation"],
      settings: { foreground: smoke(0.6) },
    },
  ],
};
