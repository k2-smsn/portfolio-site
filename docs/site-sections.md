# Site sections

The home page is one scrolling page under a fixed navigation bar. From the top:

| Section | Id | What it holds |
| --- | --- | --- |
| Graph | `home` | The project graph (see `docs/project-graph.md`), filling the screen below the bar |
| About | `about` | A paragraph about the owner, the skills with their logos, and contact icon links |
| Projects | `projects` | One panel per project: screenshot, summary, tools, GitHub, live site and "Explore in graph", then a link to all projects |

`src/app/page.tsx` puts them together. The background web stays in place behind the whole page. The site's other page
lists every project (see "Page of all projects" below).

The page is black (`--color-ink`). The bar, the project panels and the snippet panels sit on a slightly raised black
(`--color-ink-raised`), and skill and tool tags and code on a deeper grey (`--color-ink-deep`). Only the graph's
nodes carry colour (see `docs/project-graph.md`).

## Navigation bar

`src/components/site-nav/SiteNav.tsx`. The owner's name on the left leads back to the top, and the links on the right
go to each section and open the résumé in a new tab. On a narrow screen the name is left out, so the links keep one
row.

- **Height.** One CSS variable, `--nav-height` in `src/app/globals.css` (3rem), sets the bar's height, the space above
  the graph, the top of the element that measures the graph's screen, and `scroll-padding-top`, so a section linked
  from the bar starts just under it.
- **Scrolling.** A link scrolls smoothly to its section. With reduced motion, which Windows asks for whenever "Show
  animations in Windows" is off, it jumps there at once.
- **Current section.** The link of the section being read is highlighted and marked `aria-current="location"`.
  `useCurrentSection` reads where each section's top is, at most once a frame while the page scrolls or resizes, and
  `currentSection` in `src/lib/sections.ts` picks the last section whose top has passed a reading line a third of
  the way down the screen. At the bottom of the page the last section is current, even when it is too short for its
  top to reach the line.

## About section

`src/components/about/AboutSection.tsx`, with its text in `src/lib/site.ts`: `about`, `skills`, `email`,
`githubUrl` and `resumePath`. The graph's owner panel shows only the name, headline, `intro` and the résumé.

The section sits straight on the page, with no panel around it, 64rem wide at most. The paragraph and the contact
links are on the left, the skills on the right, and on a narrow screen the skills go below. The paragraph is large
text (`text-lg`), and every piece of text carries the `halo` class, a soft-edged patch of the page colour that blocks the background web.
It covers the whole box of its element, so a heading with it also needs `w-fit`.

- **Skills.** Each skill shows with its logo from `skill-icons.ts`. Logos come from react-icons: the Simple Icons set
  for most, Font Awesome for AWS, which Simple Icons does not have, and a plain code icon for any skill with no logo,
  such as Playwright. To add a skill, add its name to `site.skills` and, if a logo exists, its icon to `LOGOS`.
- **Contact.** Email, GitHub and résumé are round icon links, each named for screen readers and in a tooltip. The
  email address also shows as text that selects in one click, for a reader with no mail app.

## Projects section

`src/components/projects-section/ProjectsSection.tsx`. Each project's panel puts its screenshot beside the text on a
wide screen and above it on a narrow one. The screenshot is cut to a 16 by 10 frame, keeping its top.

- **Data.** Each project has a `screenshot`, a path under `/projects/` to a file in `public/projects/`, and a `stack`
  of 1 to 12 tools (see `docs/projects.md`). The build stops when a screenshot file is missing.
- **Explore in graph.** `ExploreButton.tsx` scrolls the page to the top and asks the graph to open the project's
  node through `requestGraphFocus` in `src/components/project-graph/graph-focus-request.ts`. The graph then moves
  keyboard focus into the project's panel.

- **View all projects.** A link below the last panel leads to the page of all projects.

## Page of all projects

`src/app/projects/page.tsx`, served at `/projects/`. A card for every project: the ones in
`content/more-projects.ts` first (see `docs/projects.md`), then the ones in the graph, which the home page already
shows. `ProjectCatalogue.tsx` sets the cards 3 to a row from 1024 pixels, 2 from 640 and 1 below that. Rows fill from
the top, and a last row with fewer cards is centred. Each card has its picture, title, summary, tools and links, with
the links lined up along the bottom of the row. The picture, tags and links are the same components as in the projects
section, kept in `src/components/project-details/`.

A project with no interface to photograph has a drawing instead. `public/projects/receipt-logger.svg` shows a receipt
rising out of an email, read by a language model and written as a new row in a spreadsheet, in the colours of the site.

The text on this page does not grow with the screen: it is 16 pixels on phones and tablets and 15 from 1024 pixels
wide, set by the `fixed-size` class in `src/app/globals.css`, while the home page grows to 22 pixels on a large one.
The cards are wide and short, about 390 by 420 pixels on a wide screen, because their pictures are cut to a 16 by 7
frame instead of the 16 by 10 one of the home page.

The page has no graph and no background web. It has no navigation bar either, since the bar's links lead to sections
that are only on the home page, so a "Back to home" link stands at the top. The `data-scroll-behavior` attribute on
the `html` element makes a move between the two pages start at the top at once instead of gliding there.

## Tests

- `tests/site/sections.test.ts`: the first section at the top of the page, the last section past the reading line,
  a section kept current until the next one reaches the line, the first section when none has, and the last
  section at the bottom of the page.
- `tests/projects/project-schema.test.ts` and `load-projects.test.ts`: screenshots outside `/projects/` or not an
  image refused, an empty or overlong stack refused, and a missing screenshot file failing the load.
