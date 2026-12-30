# Portfolio site

Developer portfolio: one scrolling page under a fixed navigation bar. Behind the whole page lies
a tree branch in wireframe that reaches into the depth of the screen, grown at random for every visit. Its branches turn slowly
around a line that sways a little, and near the cursor they light up, turn to face it and lean towards it a little.
The top section is a graph: the centre node introduces the owner, and
each project is a node that opens into branches for its code, its live site, and the security, performance and
system design work inside it, with the real code shown on each branch. Below it, the about section has a paragraph about the owner,
the skills with their logos and the contact links, and the projects section shows each project with a screenshot,
its tools and its links. A link at the bottom leads to a second page, `/projects/`, with a card for every
project, including the ones that are not in the graph.

The site is a static export of Next.js, hosted on Vercel.

## Running it

Requirements: Node.js 24.

```sh
npm install
npm run dev         # development server on http://localhost:3000
npm test            # unit tests (Vitest)
npm run typecheck   # TypeScript check
npm run build       # static export into out/
```

Set `SITE_URL` to the site's public address when building for deployment, for example
`SITE_URL=https://example.vercel.app npm run build`. On Vercel, set it as an environment variable of the project.
Link previews need it to give their image a full address.
See `docs/site-metadata.md`.

## Project layout

```
src/
  app/                          Next.js App Router: the two pages, the layout, the 404 page, the icons and the global styles
    globals.css                 the colours (black page, smoke text, one hue per kind of node), the fonts, the root size that scales the text, and the navigation bar height
    layout.tsx                  fonts, page title, description and link preview tags
    page.tsx                    the home page: checks and loads the projects while the site is built, then the bar and the 3 sections
    snippets/[file]/route.ts    one file for each project with its highlighted code, such as `/snippets/org-events.json`, made while the site is built
    projects/page.tsx           the page of all projects: a card for each one, with a link home
    not-found.tsx               the 404 page, with the background web and a link home
    icon.svg                    the browser tab icon: the owner's node joined to the three branch colours
    apple-icon.tsx              the same mark as a PNG for phone home screens, made while the site is built
    opengraph-image.tsx         the link preview picture: the mark, name and headline, made while the site is built
  components/
    site-nav/                   the fixed bar along the top (browser code)
      SiteNav.tsx               the owner's name, a link to each section and the résumé, with the current section marked
      use-current-section.ts    the section being read, kept up to date as the page scrolls
    about/                      the about section
      AboutSection.tsx          the about paragraph, the skills with logos and the contact icon links
      skill-icons.ts            the logo for each skill, from react-icons
    projects-section/           the projects section
      ProjectsSection.tsx       a panel per project: screenshot, summary, tools, GitHub, live site; then the link to all projects
      ExploreButton.tsx         opens the project's node in the graph at the top of the page (browser code)
    project-catalogue/          the page of all projects
      ProjectCatalogue.tsx      a card per project, 3 to a row: picture, title, summary, tools, links
    project-details/            the parts shared by the projects section and the page of all projects
      ProjectPicture.tsx        a project's screenshot or drawing, cut to a frame
      StackTags.tsx             the tools a project is built with, as tags
      ProjectLinks.tsx          the GitHub and live site links, leaving out one a project does not have
      pill-button.ts            the look of the round-ended buttons
    background-network/         the moving mesh behind the site (browser code)
      BackgroundNetwork.tsx     React component: a canvas that starts and stops the animation
      network-animation.ts      the frame loop: sizing, pointer tracking, movement
      draw-network.ts           draws one frame from back to front, from the lines to the nodes near the cursor
      canvas-shapes.ts          line, taper and dot helpers shared by the drawing files
    project-graph/              the projects as a graph to explore, one node at a time (browser code)
      ProjectGraph.tsx          builds the node tree, holds the node in focus, Escape goes to the parent while on screen
      graph-focus-request.ts    lets another part of the page ask the graph to open a node
      GraphView.tsx             the focus in the middle and its neighbours around it, gliding as the focus moves
      FirstPanel.tsx            the owner's panel as part of the page itself, so it shows before any script has run
      FocusPanel.tsx            the node in focus opened up to show its content, once the focus has moved
      panel-look.ts             the classes every centre panel shares, and the width of each kind
      RootContent.tsx           the inside of the owner's panel: name, headline, intro and résumé
      NeighbourNode.tsx         a parent, child or link node in the ring with its label, or a snippet card
      SatelliteNode.tsx         a ring node's own child, drawn small beside it
      NodeMarker.tsx            the shape of each kind of node, with a second ring for the parent
      node-colours.ts           the colour classes for each kind of node and each branch topic: marker and ring
      GraphEdges.tsx            the lines from the focus to its neighbours, with pulses travelling along them
      Pulse.tsx                 a small dot that runs along a line, moved by the browser without any script
      SnippetBody.tsx           the inside of a snippet's panel: title, explanation, code and GitHub link
      use-snippet-code.ts       the code of one snippet, or that it is still loading or could not be loaded
      snippet-code-files.ts     fetches each project's code file once and keeps it
      use-element-size.ts       an element's measured size, kept up to date
  lib/
    site.ts                     the owner's name, headline, intro, about paragraph, skills, email, GitHub and résumé
    page-metadata.ts            a page's title, description and link preview tags
    brand-mark.ts               reads the tab icon for the home screen icon and the link preview picture
    sections.ts                 the page's sections in order, and which one is being read
    network/                    the mesh's maths, free of browser code so it can be unit tested
      network-types.ts          shared types: points on the screen and in space, nodes, links, settings
      network-settings.ts       every number that changes how the mesh is built, moves and looks
      network-math.ts           distances and directions, shared by the files below
      build-mesh.ts             builds a mesh in space: the centre line, the branches that grow from it and their threads
      on-screen.ts              places and lengths that follow the size of the screen
      centre-line.ts            the turns of the centre line, which is the same on every visit and screen
      grow-branches.ts          branches that grow from the line in space, with their forks
      spread-branches.ts        moves the nodes of the branches apart until they stand evenly around the line
      perspective.ts            where something in space is seen on the screen, and the other way round
      space-math.ts             directions and points in space
      fit-mesh.ts               keeps the mesh on a small resize and builds a new one on a large one
      stretch-mesh.ts           moves a kept mesh onto the resized screen
      turn-branches.ts          how far each branch has turned: roaming round the line, or facing the cursor near it
      turn-mesh.ts              the branches turned around the line, as seen on the screen
      turn-paths.ts             the circle each node goes round on, and how near two of them come
      pick-threads.ts           which neighbouring nodes of different branches a thread may join, a few for each node
      show-threads.ts           the threads that show at a moment, between nodes that are near each other
      sway-mesh.ts              random bends running through the line and the branches
      keep-apart.ts             nodes that make room for each other where they pass on the screen
      pull-mesh.ts              the pull of the cursor: soft rubber, held back by the centre line
      ease-pulls.ts             the lean that follows the pull a little later, so it starts softly
      smooth-noise.ts           the random curve the mesh sways along
      seeded-random.ts          random numbers that are the same every time for the same seed
      cut-links.ts              the lines cut into pieces that fade into the distance
      look-at-depth.ts          how large and bright something is drawn at a distance
      ease-lights.ts            how brightly the cursor lights each node, rising and fading slowly
      find-lit.ts               the nodes that the cursor lights enough to see
    graph/                      the graph's maths, free of browser code so it can be unit tested
      graph-types.ts            shared types: the node tree and the layout around the focus
      graph-settings.ts         every number that changes how the graph is laid out, grown with the page's text size
      graph-tree.ts             the tree of nodes built from the projects, and the nodes drawn around a focus
      first-place.ts            the style sheet that puts the owner's panel where the layout will, before any script has run
      layout-focus.ts           places the focus with the ring around it, or a stack on phones, and fits the picture to the screen
      centre-content.ts         a branch or a snippet in the exact middle of the screen, with its cards below the panel
      place-parent.ts           makes the parent give way to centred content: above it, or bent round to its left
      place-satellites.ts       fans each ring node's own children out on its far side
      place-rows.ts             snippet cards or stacked nodes in rows below the panel
      ring-distance.ts          how far a ring node keeps from the middle of the panel
      layout-types.ts           the types these layout files share
      node-extent.ts            where each label sits and how far each node reaches with it, from the label's text
      fan-labels.ts             the side for the label of a node with satellites, clear of its fan and the panel
      nudge.ts                  a fixed nudge for each node, worked out from its id, so the graph looks hand placed
      graph-math.ts             which side of a node its label goes on
    projects/                   project data: checked, linked and its code highlighted while the site is built
      project-schema.ts         the Zod rules every project and snippet must pass, and the shorter ones for a project without snippets
      project-types.ts          the prepared shape the page draws, and the branch names and order
      load-projects.ts          checks every project, then prepares each one; bad data fails the build
      load-catalogue.ts         every project for the page of all projects, the ones in the graph last
      prepare-project.ts        a project's links and its branches in drawing order
      prepare-snippet.ts        what the page shows of a snippet, with its GitHub permalink and without its code
      snippet-code.ts           the address of a project's code file and the names inside it, for the build and the browser
      load-snippet-code.ts      the code of a project's snippets, its indent removed and highlighted
      highlight-code.ts         Shiki, run at build time, so no highlighting code reaches the browser
      code-theme.ts             the code colours: the node hues on the deep grey
content/
  more-projects.ts              the projects listed only on the page of all projects
  projects/
    index.ts                    every project in the graph, in order
    org-events/                 one folder per project
      index.ts                  title, summary, screenshot, tools, repository, pinned commit and live site
      security.ts               the 2 security snippets with their code
      performance.ts            the 2 performance snippets with their code
      system-design.ts          the 2 system design snippets with their code
    resultify/                  the chess pipeline project, laid out the same way
    photo-ims/                  the photography studio booking system, laid out the same way
public/
  resume.pdf                    the résumé, opened from the owner's panel, the bar and the about section
  projects/                     each project's screenshot, or a drawing for one with no interface
tests/
  network/                      unit tests for src/lib/network
  graph/                        unit tests for src/lib/graph and the node colours
  projects/                     unit tests for the project rules, the loaders and the permalinks
  site/                         unit tests for working out the section being read
vitest.config.ts                the `@/` and `@content/` import aliases for the tests
vercel.json                     security headers on every path, the link preview picture and home screen icon as PNG, and a day of caching for the screenshots
docs/                           how each part works in more detail
```

## How the code is written

Each operation is its own small function. A composing function at the top of each file only calls those parts
in order, so it reads like a table of contents. For example, `buildMesh` in `src/lib/network/build-mesh.ts`
reads as: place the centre line, grow branches from it, spread them out, join them with lines. A function gets its
own file when it has parts of its own that its caller does not use.

Code that needs the browser, such as the canvas and pointer events, is kept apart from the maths, so the maths
runs in plain unit tests.

## Further reading

- [docs/background-network.md](docs/background-network.md): how the mesh behind the page works and how to tune it.
- [docs/projects.md](docs/projects.md): the project data, how to add a project or a snippet, and the code colours.
- [docs/project-graph.md](docs/project-graph.md): how the graph moves its focus, how it is laid out, and how to tune it.
- [docs/site-sections.md](docs/site-sections.md): the navigation bar, the about section, the projects section and the page of all projects.
