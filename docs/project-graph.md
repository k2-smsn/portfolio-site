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
| You | Name, headline, a one-line intro and the résumé | The projects |
| A project | Its title and summary | You, GitHub, the three branches, Live site |
| A branch | Its name and its project | The project, with the branch's 2 snippets as cards below the panel |
| A snippet | Its explanation, highlighted code and the file on GitHub | Its branch |

Satellites follow the same tree: with a project in focus, each branch shows its 2 snippets as satellites and the
owner's node shows the other projects.

## Colours

The page is black and the text smoke white. The nodes and the code in snippets are the only colour, in retro arcade hues toned down to a dry,
faded look, set as `--color-node-*` theme colours in `src/app/globals.css`. Each kind of node has its own
colour, and each branch its own topic colour:

| Kind | Colour | Shape |
| --- | --- | --- |
| Owner | yellow `#e3cf7a` | filled circle |
| Project | blue `#6f7fcf` | filled circle |
| Security branch | red `#d46a6a` | filled circle |
| Performance branch | orange `#d9ab70` | filled circle |
| System design branch | cyan `#72c4d0` | filled circle |
| Link | pink `#d3abd3` | hollow ring |
| Snippet | pellet peach `#d6aca5` | diamond |

The parent's second ring and the pulses travelling to a node take its colour too. Panels, cards, lines, text and the
background web stay smoke. The Tailwind class for each use is in `NODE_COLOUR` in
`src/components/project-graph/node-colours.ts`, written out in full so Tailwind finds it. `colourOf` there picks a
node's colour: its kind, or for a branch its `branchKey`.

## Snippet cards

With a branch in focus, its 2 snippets are not markers but cards: small cousins of the centre panel with the same
border, background and rounding, each showing the snippet's title and one-sentence explanation. Nothing is hidden
until hover. Hovering or focusing a card lifts it a little with a soft shadow, as a hint that it opens; with reduced
motion the lift happens at once. Clicking a card opens the snippet's panel with its code. As satellites, in a
project's view, snippets stay small diamonds.

The cards sit side by side right below the panel, `cardRowGap` from its bottom edge and `cardGap` apart, centred under
it. They are not part of the ring: its stretch and its nudges would push each card a different way, so both stay close to
the panel and level with each other. On a screen too narrow for the row, such as a phone, there is one card to a row.

A card is `SnippetCard` in `NeighbourNode.tsx`, 18 by 11 rem, so every card has the same shape at any text size.
The explanation is cut off after seven lines, in case a long one would not fit. `neighbourhoodOf` in
`graph-tree.ts` names the children drawn as cards in `cardIds`, and `GraphView.tsx` measures one card and passes its
size to the layout.

`buildGraphTree` in `src/lib/graph/graph-tree.ts` builds the nodes from the prepared projects. Ids are built from
the project, branch and snippet ids, such as `project:org-events:security:signed-qr-tickets`.

## Moving the focus

| Input | What happens |
| --- | --- |
| Click, tap or Enter on a node in the ring | It moves into the middle and opens into its panel |
| Click, tap or Enter on a satellite | Jumps straight to it |
| The parent node, with the second ring | Goes back up one level |
| Escape | Goes back up one level |
| Hover or focus on a snippet card | Lifts it a little, as a hint that it opens |
| GitHub or Live site | Opens the page in a new tab |

Each node on screen is placed by its id, so a node that is on screen before and after a move glides from its old
place to its new one: the chosen node into the middle, the old focus out to the ring as the new parent, or as a
child when going back, and the chosen node's satellites into the ring. Nodes new to the screen grow out of the middle, and nodes that leave fade away. A line is
known by the two nodes it joins, so the line between the old and the new focus stays and its ends glide too.

After a move, keyboard focus goes to the new panel, so a keyboard reader carries on inside it. Tab then visits the
panel's links and code, then the ring, parent first.

## Layout

`layoutFocus` in `src/lib/graph/layout-focus.ts` works in screen pixels and needs the size of the panel and of a
snippet card, which are measured once they are drawn:

- **Ring.** The slots are spread evenly round a circle. With a parent the first slot is straight up and belongs to
  it. Without one, at the owner's node, the first slot is straight down. Each neighbour keeps `ringGap` from the
  panel's edge in its direction, and at least `minRingRadius` from its middle. Where the screen is wide enough the
  ring is an oval: every neighbour sits `ringStretch` times further out across the screen than down it, so the graph
  spreads into the sides. A branch and a snippet have no ring, see the next point.
- **Centred content.** With a branch or a snippet in focus, the panel and its cards are there to be read, so taken
  together they sit in the exact middle of the screen below the navigation bar (`src/lib/graph/centre-content.ts`). The
  cards go in one row below the panel, with their top edges `cardRowGap` from it and `cardGap` between them. The parent
  is the only other node, and it makes way for them (`src/lib/graph/place-parent.ts`). With its satellites it goes
  straight above the panel on a very tall screen, and bends round to the left of the panel on any other wide one, 75 to 90
  degrees from straight up. Where the satellites fit in neither place, as over a snippet on most screens and on a phone,
  the parent goes alone right above the panel, `ringGap` from it or halfway up the room there when that is less. Its label
  sits on top, or on its right when there is no room above, and then the node and its label are centred together. The
  parent is not nudged here, so it sits in the same place in every branch of a project.
- **Satellites.** Each ring node's children fan out on its far side from the middle, `satelliteDistance` from it. Each
  satellite's label sits just beyond it on a spoke, at any angle rather than one of four sides. The spokes are spread
  wider than the satellites, up to three times and across at most a half circle, so a narrow fan of two puts its
  labels well apart and a wide fan of five does not turn its outer labels back to the panel. A ring node with
  satellites moves its own label beside its fan (`src/lib/graph/fan-labels.ts`). The places are tried in turn and the
  first whose label clears the panel and the node's own satellites and their labels is taken: for a node above the
  middle of the panel, its side facing the middle of the screen, raised when needed by up to its own height to keep
  `labelClearance` above the panel's top edge; then a quarter turn the way that points away from the panel; then the
  other quarter turn, straight right and straight left. When none is clear the label takes the quarter turn away from
  the panel.
- **Nudges.** Each node is moved off its even place by a fixed amount worked out from a hash of its id
  (`src/lib/graph/nudge.ts`). The graph looks placed by hand, yet every node sits in the same spot on every visit.
  A ring node turns by at most `angleJitter`, never more than a quarter of the space between slots, and moves
  outward by at most `distanceJitter` of its distance, so it never comes closer to the panel.
- **What fits.** The oval comes first. When it would push the satellites off the screen, the ring stays round, and
  when the satellites do not fit even then, across or down, they are left out. The ring stays
  even when it is taller than the screen, because the stack is taller still. With the owner's panel on a
  laptop screen such as 1280 by 720, the projects show without their satellites. A project's satellites show on a
  1920 by 1080 screen; on 1440 by 900 the larger text leaves no room for them down the screen.
- **Stack.** When the ring is wider than the screen, as on a phone, the parent goes above the panel and the children
  in rows below it, as many to a row as fit. A stacked label sits under its node, so each node keeps only half a
  column of room across, and the panel stays centred on a narrow phone. A branch or a snippet uses the stack only on a
  screen too short to leave room for the parent above centred content, such as a phone held sideways.
- **Fitting.** A ring or a stack is centred on the screen, then moved just enough to keep every node and its label inside
  the margins. How far each node reaches on each side comes from where its label sits (`src/lib/graph/node-extent.ts`):
  a label beside a node reaches its width out on that side and half its height above and below, a label above or
  below reaches its height out and half its width to each side, and a satellite's label reaches past the satellite
  along its spoke. A label's size is worked out from its text: the words are wrapped at `charsPerLine`, which gives
  its lines, and a label of one line is only as wide as its characters. A card keeps half its own size as its room,
  since it has no label. A snippet's panel is nearly as tall as the screen, but never less than 26rem, and its code scrolls
  inside it.
- **Scrolling.** A picture taller than the screen, such as the owner's panel and its ring on a phone held sideways,
  starts at the top margin, and the layout's `height` makes the graph area that tall so the page scrolls down to the
  rest. A fixed element that fills the screen below the navigation bar measures it, so the taller graph area does not
  change the measurement.
  The background web stays in place behind the page, and the hint sits below the last node. Moving the focus scrolls the
  page back to the top, where the graph and the new panel are, at once rather than gliding.
- **Other sections.** The graph is the first section of a longer page (see `docs/site-sections.md`). Escape
  only goes back up while the graph reaches across the middle of the screen, so it does nothing while a reader is in
  another section. Another part of the page can open a node by calling `requestGraphFocus` in
  `graph-focus-request.ts`; the projects section does this for its "Explore in graph" buttons.

A label goes on the side of its node that points away from the middle, so it never sits on its own line.

## Motion

- Nodes and lines glide on a spring. Pulses, small dots, run along each line: out from the middle to the children, and in
  from the parent. Each is an element of its own that changes only its place and its opacity (`Pulse.tsx`), so the browser
  moves it without any script and without drawing the lines again. Dots inside the SVG would have it draw on every frame.
- With reduced motion, nodes and lines change place at once and only fade, and no pulses run. Windows asks for
  reduced motion whenever "Show animations in Windows" is off.

The animation library is loaded in its smallest form: the `m` elements of `motion/react-m` with only the `domMin` features,
which `LazyMotion` in `GraphView.tsx` hands to them. `motion` elements would bring in the whole library, so `strict` makes
them an error. Gestures and layout animations need more features than `domMin` has.

## Before the graph is drawn

The graph is drawn once the screen is measured, so it is built in the browser. The owner's panel does not wait for that.
`FirstPanel.tsx` makes it part of the page itself, so it can be read before any script has run, and it stays the owner's
panel until another node is opened. From then on every panel is a `FocusPanel`.

It has to stand where the layout will put it, or it would jump when the graph appears. The layout keeps the panel in the
middle unless the nodes around it need more room on one side. A grid follows the same rule by itself: the tracks around
the panel share the space that is left, and none gets smaller than a least size. `firstPlaceCss` in
`src/lib/graph/first-place.ts` asks the layout for that room at every window width while the site is built, and writes a
rule for each size from which it changes. So the rules follow the projects and the settings without any upkeep. They are
worked out for the smallest and the largest text size, which covers most windows. Where the text is in between, the panel
can stand up to 20 pixels to the side until the graph is drawn, as on a window of 1280 by 800.

## Tuning

`src/lib/graph/graph-settings.ts`:

| Setting | Effect |
| --- | --- |
| `ringGap` | How far ring nodes keep from the panel's edge |
| `minRingRadius` | The least distance of ring nodes from the panel's middle |
| `ringStretch` | How much wider than tall the ring is, where it fits |
| `nodeReach`, `nodeLabel` | How far a ring node reaches for itself, and its label's full width, line height and characters to a line |
| `labelClearance` | The space kept between a raised label and the panel below it |
| `satelliteReach`, `satelliteLabel` | The same for a satellite, with the gap between the satellite and its label |
| `margin` | The space kept clear along every edge of the screen |
| `hintRoom` | The extra space kept along the bottom, so no label runs into the hint |
| `stackColumn`, `stackRow` | The size of each place in the stack on narrow screens |
| `cardRowGap` | How far the snippet cards keep below the panel |
| `cardGap` | The space between snippet cards, across and down |
| `angleJitter`, `distanceJitter` | How far nudges move ring nodes off their even places |
| `satelliteDistance`, `satelliteStep`, `satelliteMaxSpread`, `satelliteJitter` | How satellites fan out round their node |

Text, spacing and panel widths are in rem, so the root font size in `src/app/globals.css` scales them all. It is
22 pixels on a screen of 1440 by 900 or larger. It shrinks with the screen's width and, faster, its height: about
17.6 pixels on 1366 by 768 and 16 on 1280 by 720 or a phone, so the owner's panel and its ring still fit. Node sizes are in pixels and do not scale.
Node hit areas and labels are in rem, so they do grow with the text. Their sizes in the settings are given for the
16 pixel text, and `scaleToText` grows them to the page's text size, which `GraphView.tsx` reads each time the screen
is measured, so a long label such as a two-line project name stays on the screen at every size.

Panel widths are `PANEL_SIZE` in `panel-look.ts`. The owner's panel holds only the name, headline, a one-line intro
and the résumé, since the about paragraph, skills and contact details are in the about section. Its text comes from
`src/lib/site.ts`, and the résumé is `public/resume.pdf`. Node shapes and sizes are `SHAPES` in `NodeMarker.tsx`: a
project is 48 pixels across, the owner 45, a link 39, a branch 33 and a snippet 30, so every graph node stands out
from the small points of the background web, of which only the very nearest reach 14 pixels at rest. Satellites are drawn at
0.62 of that size, and each marker is drawn after its label, so the patch behind the label does not cover it. The
parent's second ring is `PARENT_RING`, and the click area of a ring node, `HIT_AREA` in `NeighbourNode.tsx`, is wide
enough to hold it. The glide is the spring in `GraphView.tsx` and `GraphEdges.tsx`, and pulse speed is
in `Pulse.tsx`. To change a node colour, change its `--color-node-*` value in `globals.css`.

## Tests

`tests/graph/` covers the maths:

- `graph-tree.test.ts`: the owner at the root with one child per project, a project's children in ring order, each
  branch's 2 snippets and their parent, the links' addresses, no parent for the root and no children for a snippet,
  an error naming a missing node, the focus's siblings as the parent's satellites without the focus itself, each
  child's own children as its satellites, the label of every drawn node and of no other, and snippet children, and
  no other node, named as cards. Also the project that a node at any depth is in, and where a snippet's code is found.
- `first-place.test.ts`: the owner's panel stands within a pixel of where the layout puts it on 22 windows, from small phones
  to large desktops, with the real projects, and there is a rule for even the narrowest screen.
- `layout-focus.test.ts`: a single child below the panel, the parent straight above with children spread round the
  rest, the gap kept from a wide panel, the picture moved down so the parent stays on screen, the ring stretched
  across but not down, the ring kept round when the oval would push satellites off the screen, the picture moved up to
  keep the hint clear, the height of a picture that fits and of one taller than the screen, a stacked panel kept
  centred however wide the room beside ring nodes, the stack on a narrow screen with full and partial rows, every node
  inside the screen at three sizes, satellites fanned on the far side of their node, satellites left out when they do
  not fit across or down the screen, satellite label spokes spread up to three times or to a half circle, owner labels
  beside their fans and above the panel facing the middle, a label above its node when the node sits beside the
  panel near its top edge, satellites inside the screen, nudged nodes in the same spot
  every time and within their limits, the quarter-slot cap on turning, and the nudge itself staying between -1 and 1
  and the same for the same id. For cards: a single card straight below the panel at the card row gap, two cards
  side by side and equally close to the panel however the ring is stretched and nudged, the parent's satellites kept
  above the panel with cards below it, every card inside the screen at three sizes, cards stacked one per row
  on a phone a card gap apart, and two cards side by side without touching where they fit.
  For centred content: the panel and its cards in the exact middle, a panel alone with its parent in the middle at three
  heights, the parent straight above with its label on top, the parent closer with its label on the right, the parent bent
  to the left for its satellites, satellites left out where they fit in neither place, and content too tall for the
  screen starting at the top.
- `graph-math.test.ts`: label sides.
- `node-extent.test.ts`: words wrapped onto lines, long words over several lines, the real satellite labels wrapped as
  the browser wraps them, how far a node reaches with its label beside, above and below it, a one-line label only as
  wide as its characters, and a satellite's label along its spoke.
- `fan-labels.test.ts`: a node without satellites left as it is, a label facing the middle raised just enough to
  clear the panel, no rise of more than the label's height, and a label moved off a side its own satellite takes.
- `graph-settings.test.ts`: node and label sizes grown with the text and nothing else, unchanged at the smallest
  text, and never shrunk below it.
