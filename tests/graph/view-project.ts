import type { ProjectView, SnippetView } from "../../src/lib/projects/project-types";

// A prepared project with its three branches of 2 snippets, as the graph receives it.
export function viewProject(id: string): ProjectView {
  return {
    id,
    title: `Project ${id}`,
    summary: "A project used by the tests.",
    screenshot: "/projects/org-events.webp",
    stack: ["TypeScript"],
    links: { github: `https://github.com/owner/${id}`, live: `https://${id}.example.com` },
    branches: [
      { key: "security", label: "Security", snippets: [snippet(`${id}-a`), snippet(`${id}-b`)] },
      { key: "performance", label: "Performance", snippets: [snippet(`${id}-c`), snippet(`${id}-d`)] },
      { key: "systemDesign", label: "System design", snippets: [snippet(`${id}-e`), snippet(`${id}-f`)] },
    ],
  };
}

function snippet(id: string): SnippetView {
  return {
    id,
    title: `Snippet ${id}`,
    explanation: "It does one thing.",
    path: "src/demo.ts",
    lines: { start: 1, end: 1 },
    language: "typescript",
    permalink: "https://github.com/owner/demo/blob/0/src/demo.ts#L1-L1",
    html: "<pre></pre>",
  };
}
