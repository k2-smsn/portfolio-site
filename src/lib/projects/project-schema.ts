import { z } from "zod";

// PROJECT DATA RULES
// Every project file in `content/projects` is checked against these schemas when the site is built, so a missing link,
// a branch without exactly 2 snippets or an excerpt that does not fit its line range stops the build.

// An excerpt longer than this no longer fits on a snippet card.
export const MAX_EXCERPT_LINES = 32;

const LANGUAGES = ["typescript", "javascript", "terraform"] as const;

const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by dashes");

const lineRangeSchema = z
  .object({ start: z.int().positive(), end: z.int().positive() })
  .refine((lines) => lines.end >= lines.start, "The end line comes before the start line");

// SNIPPET
// One code excerpt from a project's repository. `lines` are the excerpt's lines in that file at the project's pinned
// commit, and `code` holds exactly those lines, so the excerpt and its GitHub permalink always show the same code.
export const snippetSchema = z
  .object({
    id: slugSchema,
    title: z.string().min(1).max(60),
    explanation: z.string().min(1).max(320).refine(hasOneOrTwoSentences, "Write the explanation in 1 or 2 sentences"),
    path: z.string().regex(/^(?!\/)(?!.*\.\.)[\w./-]+$/, "Use a path relative to the repository root"),
    lines: lineRangeSchema,
    language: z.enum(LANGUAGES),
    code: z.string().min(1),
  })
  .refine(codeFitsLineRange, { message: "The code must have one line for each line in the range", path: ["code"] })
  .refine(codeIsShortEnough, { message: `An excerpt has at most ${MAX_EXCERPT_LINES} lines`, path: ["lines"] });

// A branch of a project node always splits into exactly 2 snippets.
const snippetPairSchema = z.tuple([snippetSchema, snippetSchema]);

// SHARED FIELDS
// The parts every project has, with or without a node in the graph.
const titleSchema = z.string().min(1).max(40);
const summarySchema = z.string().min(1).max(160);
const stackSchema = z.array(z.string().min(1).max(24)).min(1).max(12);
const picturePathSchema = z
  .string()
  .regex(/^\/projects\/[\w-]+\.(png|jpg|webp|svg)$/, "Use a png, jpg, webp or svg path such as /projects/name.png");
const liveUrlSchema = z.url({ protocol: /^https$/ });
const repoUrlSchema = z
  .string()
  .regex(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/, "Use the repository's https://github.com address");

// PROJECT
// The repository is pinned to one commit, so the permalinks keep pointing at the code shown even after the repository
// moves on. The screenshot is an image in `public/projects/`, given by the path it is served at, and the stack is the
// list of tools shown as tags beside it in the projects section.
export const projectSchema = z
  .object({
    id: slugSchema,
    title: titleSchema,
    summary: summarySchema,
    screenshot: picturePathSchema,
    stack: stackSchema,
    repo: z.object({
      url: repoUrlSchema,
      commit: z.string().regex(/^[0-9a-f]{40}$/, "Use the full 40 character commit hash"),
    }),
    liveUrl: liveUrlSchema,
    branches: z.object({
      security: snippetPairSchema,
      performance: snippetPairSchema,
      systemDesign: snippetPairSchema,
    }),
  })
  .refine(hasUniqueSnippetIds, { message: "Every snippet in a project needs its own id", path: ["branches"] });

// MORE PROJECTS
// A project listed only on the page of all projects. It has no snippets, so its repository needs no pinned commit. It
// may lack a live site or a public repository, but not both. Its picture may be a drawing instead of a screenshot, so
// it says in `alt` what it shows, for screen readers.
export const moreProjectSchema = z
  .object({
    id: slugSchema,
    title: titleSchema,
    summary: summarySchema,
    picture: z.object({ src: picturePathSchema, alt: z.string().min(1).max(120) }),
    stack: stackSchema,
    githubUrl: repoUrlSchema.optional(),
    liveUrl: liveUrlSchema.optional(),
  })
  .refine(hasALink, "Give the project a githubUrl, a liveUrl or both");

export type SnippetInput = z.input<typeof snippetSchema>;
export type Snippet = z.output<typeof snippetSchema>;
export type ProjectInput = z.input<typeof projectSchema>;
export type Project = z.output<typeof projectSchema>;
export type BranchKey = keyof Project["branches"];
export type MoreProjectInput = z.input<typeof moreProjectSchema>;
export type MoreProject = z.output<typeof moreProjectSchema>;

function hasOneOrTwoSentences(text: string): boolean {
  const sentenceEnds = text.match(/[.!?](\s|$)/g) ?? [];
  return sentenceEnds.length >= 1 && sentenceEnds.length <= 2;
}

function codeFitsLineRange(snippet: { code: string; lines: { start: number; end: number } }): boolean {
  return countLines(snippet.code) === snippet.lines.end - snippet.lines.start + 1;
}

function codeIsShortEnough(snippet: { code: string }): boolean {
  return countLines(snippet.code) <= MAX_EXCERPT_LINES;
}

function countLines(code: string): number {
  return code.split("\n").length;
}

function hasALink(project: { githubUrl?: string; liveUrl?: string }): boolean {
  return project.githubUrl !== undefined || project.liveUrl !== undefined;
}

function hasUniqueSnippetIds(project: { branches: Record<string, { id: string }[]> }): boolean {
  const ids = Object.values(project.branches).flatMap((snippets) => snippets.map((snippet) => snippet.id));
  return new Set(ids).size === ids.length;
}
