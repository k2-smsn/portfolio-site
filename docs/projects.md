# Projects and snippets

The data behind every project node: its links and the six code snippets that show its security, performance and
system design work. The data is checked and the code highlighted while the site is built, so the browser gets plain
HTML and a project with bad data never reaches the live site. The code is not in the page. The graph loads it when a
project is opened.

## Where the data lives

Each project is a folder in `content/projects/`, and `content/projects/index.ts` lists the projects in the order they
are placed around the centre node.

```
content/projects/org-events/
  index.ts           title, summary, repository, pinned commit and live site
  security.ts        2 snippets
  performance.ts     2 snippets
  system-design.ts   2 snippets
```

A snippet looks like this:

```ts
{
  id: "lambda-bundles",
  title: "One small bundle per Lambda",
  explanation: "esbuild turns every handler into its own ES module bundle ... Small bundles keep cold starts fast.",
  path: "services/api/build.mjs",
  lines: { start: 1, end: 23 },
  language: "javascript",
  code: `import { build } from "esbuild";
...`,
}
```

The code is a template string, so a backtick inside it is written as `` \` `` and a `${` as `\${`. The page shows the
code exactly as it was in the repository; the indent every line shares is removed for display only.

## The rules

`src/lib/projects/project-schema.ts` holds the rules, written with Zod. The build stops with a message naming the
project and the field when any of them fails.

| Rule | Why |
| --- | --- |
| Ids are lowercase words joined by dashes, unique in a project and across projects | They become keys and, later, parts of addresses. |
| The repository is an `https://github.com/owner/name` address with a full 40 character commit | Permalinks point at that commit, so they keep showing the same code after the repository changes. |
| The live site uses https | |
| `screenshot` is a png, jpg, webp or svg path under `/projects/`, and the file is in `public/projects/` | The projects section shows it; a missing file stops the build. |
| `stack` lists 1 to 12 tools | They show as tags beside the screenshot. |
| Each of `security`, `performance` and `systemDesign` has exactly 2 snippets | The graph draws each branch splitting into 2. |
| The explanation is 1 or 2 sentences, at most 320 characters | It has to fit on a card. |
| `path` is relative to the repository root and never contains `..` | It is part of the permalink. |
| `code` has exactly one line for each line from `lines.start` to `lines.end` | The excerpt and its permalink show the same lines. |
| An excerpt has at most 32 lines | A longer one no longer fits on a card. |
| `language` is `typescript`, `javascript` or `terraform` | Only those grammars are loaded. Add a grammar in `highlight-code.ts` and the name in the schema to allow another. |

The content files also use `satisfies ProjectInput` and `satisfies [SnippetInput, SnippetInput]`, so most mistakes
show up in the editor before the build.

## How a project is prepared

`loadProjects` in `src/lib/projects/load-projects.ts` runs inside the home page while the site is built. It:

1. checks each project against the schema,
2. checks that no two projects share an id,
3. prepares each project with `prepareProject`: the GitHub and live links, then the branches in the order
   Security, Performance, System design (`BRANCHES` in `project-types.ts`),
4. prepares each snippet with `prepareSnippet`: its texts and the permalink
   `https://github.com/<owner>/<repo>/blob/<commit>/<path>#L<start>-L<end>`, but not its code.

## The code files

The highlighted code is by far the largest part of a project, and most visitors open only a few snippets. So the page
leaves it out. The route `src/app/snippets/[file]/route.ts` makes one file for each project while the site is built, such
as `/snippets/org-events.json`. It holds the code of all the project's snippets as HTML, by branch and snippet id, such as
`security:signed-qr-tickets`. `loadSnippetCode` in `src/lib/projects/load-snippet-code.ts` removes the indent that the
lines of an excerpt share and highlights the code with Shiki. The address and the names are in
`src/lib/projects/snippet-code.ts`, which the build and the browser share.

The graph fetches a project's file as soon as the project is opened, so the code is usually there before a snippet is
chosen. When it is not, blank lines keep its place in the panel, so the panel does not change its size when the code
comes in. When the file cannot be loaded the panel says so, and its link still opens the code on GitHub. Opening a
snippet again tries once more.

Shiki uses its JavaScript regular expression engine, so no WebAssembly file is needed at build time, and one
highlighter is shared by every snippet.

## Adding a snippet or a project

1. Pick the commit to pin and read the file at that commit: clone the repository somewhere outside this project
   and run `git checkout <commit>`.
2. Copy the lines into the `code` string and set `lines` to their first and last line numbers.
3. Run `npm test`. The test `loads every real project in content/projects` fails on any broken rule.

A new project is a new folder like `org-events/` and one more entry in `content/projects/index.ts`.

Its screenshot goes in `public/projects/` as WebP, 1200 pixels wide at quality 80. The panel shows it at most
about 600 pixels wide, so 1200 stays sharp on high-density screens, and WebP keeps each one near 30 to 50 KB, against
100 to 300 KB as PNG. `sharp`, installed with Next.js, converts one:

```sh
node -e "require('sharp')('shot.png').resize({ width: 1200 }).webp({ quality: 80, effort: 6 }).toFile('public/projects/name.webp')"
```

## Listing a project without a node

A project can be on the page of all projects (`/projects/`) without being in the graph. It is one entry in
`content/more-projects.ts`, shown in that order before the projects of the graph:

```ts
{
  id: "receipt-logger",
  title: "Receipt Logger",
  summary: "Logs emailed receipts to a Google Sheet ...",
  picture: { src: "/projects/receipt-logger.svg", alt: "Drawing of a receipt ..." },
  stack: ["n8n", "Docker"],
  githubUrl: "https://github.com/owner/name",
  liveUrl: "https://example.com",
}
```

The title, summary, stack and addresses follow the same rules as above (`moreProjectSchema` in `project-schema.ts`).
It has no snippets or pinned commit. `picture` follows the rule of `screenshot`: a png, jpg, webp or svg file in
`public/projects/`, or the build stops. Its `alt` says what the picture shows, in at most 120 characters, because it
can be a drawing instead of a screenshot. The card shows it in a 16 by 7 frame and keeps the top, so a picture made
for the card alone fits best at 1200 by 525. A screenshot is converted as described above. Either `githubUrl` or
`liveUrl` can be left out, but not both, and the page leaves out the button of a missing one. `loadCatalogue` in
`src/lib/projects/load-catalogue.ts` puts the two lists together while the site is built, and stops the build when
two projects share an id. A project of the graph is listed on its own, so it is never written twice.

## Code colours

`src/lib/projects/code-theme.ts` colours code with the same dry retro hues as the graph's nodes
(`--color-node-*` in `src/app/globals.css`), on the deep grey `#191b21` (`--color-ink-deep`). Every hue has a
contrast of at least 8 to 1 against that grey.

| Kind | Look |
| --- | --- |
| Keywords | yellow `#e3cf7a`, bold |
| Function names, Terraform attribute names | cyan `#72c4d0` |
| Type names, Terraform block types such as `data` | pink `#d3abd3` |
| Strings, Terraform block labels | peach `#d6aca5` |
| Numbers and constants | orange `#d9ab70` |
| Plain code | smoke at 86 percent |
| Punctuation and operators | smoke at 60 percent |
| Comments | smoke at 50 percent, italic |

To find the scope Shiki gives a token, call `codeToTokens` with `includeExplanation: true` and read each token's
scopes. A more specific scope in the theme wins over a shorter one.

## Where it is drawn

The home page passes the prepared projects to the project graph, which draws each snippet as a diamond and its card.
See [project-graph.md](project-graph.md).

## Tests

- `tests/projects/project-schema.test.ts`: a complete project passes; a missing repository or live site, a non-https
  live site, a non-GitHub repository, a short commit, a branch with 1 or 3 snippets, a missing branch, a repeated
  snippet id, code that does not fit its lines, an end line before the start, an excerpt over 32 lines, an explanation
  of 3 sentences, a path with `..` and an unknown language all fail.
- `tests/projects/load-projects.test.ts`: every real project loads with its three branches of 2 snippets; the
  code is left out; bad data names the project and the field; two projects with one id
  fail.
- `tests/projects/more-project-schema.test.ts`: a project with both links or either one passes; no link at all, a
  non-https live site, a non-GitHub repository, a missing picture, one outside `/projects/` or without its `alt`, an
  empty summary and an empty stack fail.
- `tests/projects/load-catalogue.test.ts`: the projects of the graph come last; an entry has only the links its
  project has; a project of the graph shows its screenshot; a picture that is not in `public/`
  fails; bad data names the entry and the field; an id already used in the graph fails.
- `tests/projects/prepare-snippet.test.ts`: the permalink has the exact GitHub form.
- `tests/projects/load-snippet-code.test.ts`: a project's file has the code of every snippet; the code comes out as Shiki
  HTML in the site's colours, Terraform included; the shared indent is removed without touching the code's own
  indentation; an unknown project fails.
