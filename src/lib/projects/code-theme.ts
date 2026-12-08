import type { ThemeRegistration } from "shiki";

// CODE COLOURS
// The site uses two colours only, so code is not coloured by hue. Every token is smoke on the deep grey-blue, and kinds
// of token differ by strength: keywords and names are full smoke, plain code is a little softer, strings softer still,
// and punctuation and comments fade back the most. Comments are also set in italics.

const SMOKE = "#f2f2ef";
const SLATE_BLUE_DEEP = "#2f3a48";

// A two digit hex alpha for an opacity between 0 and 1, added after the six digit colour.
function smoke(opacity: number): string {
  return `${SMOKE}${Math.round(opacity * 255).toString(16).padStart(2, "0")}`;
}

export const codeTheme: ThemeRegistration = {
  name: "smoke-on-slate",
  type: "dark",
  colors: {
    "editor.background": SLATE_BLUE_DEEP,
    "editor.foreground": smoke(0.86),
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: smoke(0.5), fontStyle: "italic" },
    },
    {
      scope: ["keyword", "storage", "storage.type", "keyword.control", "keyword.operator.new", "keyword.operator.expression"],
      settings: { foreground: SMOKE, fontStyle: "bold" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function", "entity.name.type", "support.type"],
      settings: { foreground: SMOKE },
    },
    {
      scope: ["string", "string.template", "punctuation.definition.string"],
      settings: { foreground: smoke(0.68) },
    },
    {
      scope: ["constant.numeric", "constant.language", "support.constant"],
      settings: { foreground: SMOKE },
    },
    {
      scope: ["punctuation", "meta.brace", "keyword.operator", "punctuation.definition.template-expression"],
      settings: { foreground: smoke(0.6) },
    },
  ],
};
