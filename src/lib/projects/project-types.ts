import type { BranchKey, Snippet } from "./project-schema";

// PROJECTS READY TO DRAW
// The checked project data with the links worked out and every excerpt already highlighted as HTML.

// The branches in the order they are drawn, with the names shown on them.
export const BRANCHES: readonly { key: BranchKey; label: string }[] = [
  { key: "security", label: "Security" },
  { key: "performance", label: "Performance" },
  { key: "systemDesign", label: "System design" },
];

export type SnippetView = Pick<Snippet, "id" | "title" | "explanation" | "path" | "lines" | "language"> & {
  permalink: string;
  html: string;
};

export type BranchView = { key: BranchKey; label: string; snippets: SnippetView[] };

// One project on the page of all projects. `inGraph` tells whether it also has a node in the graph.
export type CatalogueEntry = {
  id: string;
  title: string;
  summary: string;
  picture: { src: string; alt: string };
  stack: string[];
  links: { github?: string; live?: string };
  inGraph: boolean;
};

export type ProjectView = {
  id: string;
  title: string;
  summary: string;
  screenshot: string;
  stack: string[];
  links: { github: string; live: string };
  branches: BranchView[];
};
