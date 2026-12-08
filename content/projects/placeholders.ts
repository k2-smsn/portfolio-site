import type { ProjectInput, SnippetInput } from "@/lib/projects/project-schema";

// PLACEHOLDER PROJECTS
// Two stand-in projects that fill the graph with more than one project while the real ones are written. They pass the
// same checks as a real project. Their repository, commit and live site are placeholders, so their links lead nowhere
// useful. A real project lives in its own folder, like `org-events`, with one file for each branch.

export const projectTwo = placeholderProject("project-two", "Project Two");
export const projectThree = placeholderProject("project-three", "Project Three");

function placeholderProject(id: string, title: string) {
  return {
    id,
    title,
    summary: `A placeholder for a future project. It shows how ${title} sits in the graph beside the others.`,
    screenshot: "/projects/placeholder.svg",
    stack: ["Placeholder"],
    repo: {
      url: `https://github.com/k2-smsn/${id}`,
      commit: "0000000000000000000000000000000000000000",
    },
    liveUrl: "https://example.com",
    branches: {
      security: [placeholderSnippet("security", "one"), placeholderSnippet("security", "two")],
      performance: [placeholderSnippet("performance", "one"), placeholderSnippet("performance", "two")],
      systemDesign: [placeholderSnippet("system-design", "one"), placeholderSnippet("system-design", "two")],
    },
  } satisfies ProjectInput;
}

function placeholderSnippet(branch: string, order: string): SnippetInput {
  return {
    id: `${branch}-${order}`,
    title: `Placeholder snippet ${order}`,
    explanation: "A placeholder for a real code excerpt. It shows where the explanation of the excerpt goes.",
    path: `src/${branch}/example.ts`,
    lines: { start: 1, end: 3 },
    language: "typescript",
    code: `export function example(input: string): string {
  return input.trim();
}`,
  };
}
