# Project graph

The whole site is one graph, explored one node at a time. The node in focus sits in the middle of the screen,
opened up into a panel that shows its content. Every node it connects to sits in a ring around it: its parent at
the top, marked with a second ring, and its children spread round the rest. Each ring node also shows its own
children as small satellites beside it, so the graph always shows one level more than the ring. The parent's
satellites are the focus's siblings, so with a project open, the owner's node still shows every other project.
Choosing any node moves it into the middle, and the graph rearranges itself around it.

## The nodes

```
You (the owner)
  Project, such as Org Events
    GitHub        link, opens the repository in a new tab
    Security      branch
      2 snippets
    Performance   branch
      2 snippets
    System design branch
      2 snippets
    Live site     link, opens the live site in a new tab
```

| In focus | The panel shows | The ring holds |
| --- | --- | --- |
| You | Name, headline, bio, skills, email, GitHub and résumé | The projects |
| A project | Its title and summary | You, GitHub, the three branches, Live site |
| A branch | Its name and its project | The project and its 2 snippets |
| A snippet | Its explanation, highlighted code and the file on GitHub | Its branch |

Satellites follow the same tree: with a project in focus, each branch shows its 2 snippets as satellites and the
owner's node shows the other projects.

`buildGraphTree` in `src/lib/graph/graph-tree.ts` builds the nodes from the prepared projects. Ids are built from
the project, branch and snippet ids, such as `project:org-events:security:webhook-signature`.

## Moving the focus

| Input | What happens |
| --- | --- |
| Click, tap or Enter on a node in the ring | It moves into the middle and opens into its panel |
| Click, tap or Enter on a satellite | Jumps straight to it |
| The parent node, with the second ring | Goes back up one level |
| Escape | Goes back up one level |
| Hover or focus on a snippet in the ring | Shows its one-sentence explanation under its name |
| GitHub or Live site | Opens the page in a new tab |

Each node on screen is placed by its id, so a node that is on screen before and after a move glides from its old
place to its new one: the chosen node into the middle, the old focus out to the ring as the new parent, or as a
child when going back, and the chosen node's satellites into the ring. Nodes new to the screen grow out of the middle, and nodes that leave fade away. A line is
known by the two nodes it joins, so the line between the old and the new focus stays and its ends glide too.

After a move, keyboard focus goes to the new panel, so a keyboard reader carries on inside it. Tab then visits the
panel's links and code, then the ring, parent first.

## Layout

`layoutFocus` in `src/lib/graph/layout-focus.ts` works in screen pixels and needs the size of the panel, which is
measured once it is drawn:

- **Ring.** The slots are spread evenly round a circle. With a parent the first slot is straight up and belongs to
  it. Without one, at the owner's node, the first slot is straight down. Each neighbour keeps `ringGap` from the
  panel's edge in its direction, and at least `minRingRadius` from its middle.
- **Satellites.** Each ring node's children fan out on its far side from the middle, `satelliteDistance` from it.
  The middle satellite keeps its label on the far side and the others put theirs out to the sides. A ring node with
  satellites puts its own label a quarter turn round, beside its fan.
- **Nudges.** Each node is moved off its even place by a fixed amount worked out from a hash of its id
  (`src/lib/graph/nudge.ts`). The graph looks placed by hand, yet every node sits in the same spot on every visit.
  A ring node turns by at most `angleJitter`, never more than a quarter of the space between slots, and moves
  outward by at most `distanceJitter` of its distance, so it never comes closer to the panel.
- **What fits.** When the satellites do not fit on the screen, across or down, they are left out. The ring stays
  even when it is taller than the screen, because the stack is taller still. With the owner's tall panel on a
  laptop screen such as 1280 by 720, the projects show without their satellites.
- **Stack.** When the ring is wider than the screen, as on a phone, the parent goes above the panel and the children
  in rows below it, as many to a row as fit.
- **Fitting.** The picture is centred on the screen, then moved just enough to keep every node and its label inside
  the margins. A snippet's panel is nearly as tall as the screen and its code scrolls inside it.

A label goes on the side of its node that points away from the middle, so it never sits on its own line.

## Motion

- Nodes and lines glide on a spring. Pulses, small dots drawn with SVG animation so they cost no script, run along
  each line: out from the middle to the children, and in from the parent.
- The cursor line reaches from the mouse to the nearest node. It reads the screen position of every element marked
  `data-node-point` on each frame while a mouse is over the page.
- With reduced motion, nodes and lines change place at once and only fade, and no pulses run. Windows asks for
  reduced motion whenever "Show animations in Windows" is off.

The graph is drawn once the screen is measured, so it is built in the browser. The page's heading carries the name
and headline for screen readers from the start.

## Tuning

`src/lib/graph/graph-settings.ts`:

| Setting | Effect |
| --- | --- |
| `ringGap` | How far ring nodes keep from the panel's edge |
| `minRingRadius` | The least distance of ring nodes from the panel's middle |
| `nodeRoom` | Room kept round each node for its label when fitting to the screen |
| `margin` | The space kept clear along every edge of the screen |
| `stackColumn`, `stackRow` | The size of each place in the stack on narrow screens |
| `angleJitter`, `distanceJitter` | How far nudges move ring nodes off their even places |
| `satelliteDistance`, `satelliteStep`, `satelliteMaxSpread`, `satelliteJitter` | How satellites fan out round their node |
| `cursorReach` | How far the cursor line reaches |

Panel widths are `PANEL_SIZE` in `FocusPanel.tsx`. The owner's panel is wide so its bio and skills take few
lines, which keeps the ring below it on screen. Its text comes from `src/lib/site.ts`, and the résumé is
`public/resume.pdf`. Node shapes and sizes are `SHAPES` in `NodeMarker.tsx`: a
project is 32 pixels across, the owner 30, a link 26, a branch 22 and a snippet 20, so every graph node stands out
from the 12 pixel dots of the background web. Satellites are drawn at 0.62 of that size. The parent's second ring is
`PARENT_RING`, and the click area of a ring node, `HIT_AREA` in `NeighbourNode.tsx`, is wide enough to hold it.
The glide is the spring in `GraphView.tsx` and `GraphEdges.tsx`, and pulse speed is at the bottom of `GraphEdges.tsx`.

## Tests

`tests/graph/` covers the maths:

- `graph-tree.test.ts`: the owner at the root with one child per project, a project's children in ring order, each
  branch's 2 snippets and their parent, the links' addresses, no parent for the root and no children for a snippet,
  an error naming a missing node, the focus's siblings as the parent's satellites without the focus itself, and each
  child's own children as its satellites.
- `layout-focus.test.ts`: a single child below the panel, the parent straight above with children spread round the
  rest, the gap kept from a wide panel, the picture moved down so the parent stays on screen, the stack on a narrow
  screen with full and partial rows, every node inside the screen at three sizes, satellites fanned on the far side
  of their node, satellites left out when they do not fit across or down the screen, satellite and owner label sides, satellites inside the
  screen, nudged nodes in the same spot every time and within their limits, the quarter-slot cap on turning, and the
  nudge itself staying between -1 and 1 and the same for the same id.
- `graph-math.test.ts`: label sides and the nearest point in reach.
