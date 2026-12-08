# Portfolio site

A developer portfolio drawn as a graph. A faint web of nodes drifts behind the page and reaches for the cursor.
In front of it, each project is a node that opens into branches for its code, its live site, and the security,
performance and system design work inside it, with the real code shown on each branch.

The site is a static export of Next.js, served from a private S3 bucket behind CloudFront.

## Running it

Requirements: Node.js 24.

```sh
npm install
npm run dev         # development server on http://localhost:3000
npm test            # unit tests (Vitest)
npm run typecheck   # TypeScript check
npm run build       # static export into out/
```

## Project layout

```
src/
  app/                          Next.js App Router: the page, the layout and the global styles
    globals.css                 the two colours and the fonts, as Tailwind theme values
    layout.tsx                  fonts, page title and description
    page.tsx                    the home page: checks and loads the projects while the site is built
  components/
    background-network/         the moving web behind the site (browser code)
      BackgroundNetwork.tsx     React component: a canvas that starts and stops the animation
      network-animation.ts      the frame loop: sizing, pointer tracking, reduced motion
      draw-network.ts           draws one frame of lines and nodes onto the canvas
    snippet-preview/
      SnippetPreview.tsx        a plain list of every project's snippet cards, until the project graph replaces it
  lib/
    site.ts                     name, headline and GitHub link shown on the page
    network/                    the web's maths, free of browser code so it can be unit tested
      network-types.ts          shared types: points, nodes, links, settings
      network-settings.ts       every number that changes how the web looks and feels
      network-math.ts           distance, closeness and edge wrapping, shared by the files below
      fit-nodes.ts              how many nodes a screen gets, keeping existing ones on resize
      create-nodes.ts           places new nodes with a random position and drift
      step-nodes.ts             moves every node one frame: cursor drag, speed easing, movement, wrapping
      find-links.ts             which lines to draw: node to node, and node to cursor
      float-nodes.ts            the gentle floating of the calm web shown with reduced motion
    projects/                   project data: checked, linked and highlighted while the site is built
      project-schema.ts         the Zod rules every project and snippet must pass
      project-types.ts          the prepared shape the page draws, and the branch names and order
      load-projects.ts          checks every project, then prepares each one; bad data fails the build
      prepare-project.ts        a project's links and its branches in drawing order
      prepare-snippet.ts        a snippet's GitHub permalink, its indent removed and its code highlighted
      highlight-code.ts         Shiki, run at build time, so no highlighting code reaches the browser
      code-theme.ts             the two-colour code theme: smoke at different strengths on the deep grey-blue
content/
  projects/
    index.ts                    every project on the site, in order
    org-events/                 one folder per project
      index.ts                  title, summary, repository, pinned commit and live site
      security.ts               the 2 security snippets with their code
      performance.ts            the 2 performance snippets with their code
      system-design.ts          the 2 system design snippets with their code
tests/
  network/                      unit tests for src/lib/network
  projects/                     unit tests for the project rules, the loader and the permalinks
vitest.config.ts                the `@/` and `@content/` import aliases for the tests
e2e/                            Playwright tests
infra/                          Terraform for S3, CloudFront and the deploy role
docs/                           how each part works in more detail
```

## How the code is written

Each operation is its own small function. A composing function at the top of each file only calls those parts
in order, so it reads like a table of contents. For example, `stepNodes` in `src/lib/network/step-nodes.ts` reads
as: follow the cursor, settle the speed, move, wrap at the edges. A function gets its own file when it has parts
of its own that its caller does not use.

Code that needs the browser, such as the canvas and pointer events, is kept apart from the maths, so the maths
runs in plain unit tests.

## Further reading

- [docs/background-network.md](docs/background-network.md): how the moving web works and how to tune it.
- [docs/projects.md](docs/projects.md): the project data, how to add a project or a snippet, and the code colours.
