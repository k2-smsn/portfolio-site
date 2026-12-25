# Background network

A wireframe mesh like a hologram that lies behind the whole site. A bright line winds through it from the top left to the
bottom right, always in the same place. The mesh around the line is put together at random, so every visit has its own, and
it all moves slowly like a snake. It is decoration only: screen readers skip it and clicks pass straight through it to the
page.

## What it does

- **Shape.** The centre line comes in from the left edge, just below the bar at the top of the page, and leaves through
  the bottom near the right corner. Every turn of it is a node. Other nodes gather around it, crowded beside the line and
  with more room further out, and sharp triangles join them all. Some lines are left out, and the triangles are never
  filled. Away from the line the screen stays black.
- **Look.** Thin lines and small round points on black, in the smoke white of the text but much fainter, so the white looks
  flat and muted. Nothing glows: the centre line stands out only because its lines are thicker and a little brighter.
- **Depth.** Some nodes look close and others far away. Near ones are larger and brighter, and a line gets thinner and
  fainter on its way to a far one. The centre line winds towards the viewer and away as well.
- **Movement.** New random bends keep starting at the top left and run down the line, the way the body of a snake
  follows the turns of its head. Near nodes move further than far ones, as they would seem to in space. The
  movement never repeats.
- **Cursor.** Nodes near the cursor grow, brighten up to full white and draw bright lines to it, the more so the
  nearer they are. They light up slowly and fade as slowly when the cursor moves on or leaves. This is the only bright
  thing in the mesh, so it is easy to notice. The cursor never moves a node.

## Staying in the background

The mesh is kept dim, and everything on the page lies above it and blocks it:

- Panels, cards, tiles and buttons have a solid background.
- Text that stands straight on the page has the `halo` class of `globals.css`, a patch of the page colour with soft
  edges.
- The canvas is fixed, and a fixed element is painted over content that is not positioned. Every page that shows it
  therefore has `relative` on its `main` element.

## Reduced motion

When the visitor's system asks for reduced motion, the mesh sways at less than half its speed (`calmShare`). It still
moves, because that keeps the site alive and is far from the large or fast movement that setting exists to prevent.

On Windows, browsers report reduced motion to every site when **Settings, Ease of Access, Display,
Show animations in Windows** is off. To see the full speed on such a machine, turn that setting on.

## How the mesh is built

`buildMesh` in `src/lib/network/build-mesh.ts` builds a mesh once for each visit.

1. **Centre line.** Its turns are the list in `centre-line.ts`, as shares of the width and the height of the screen. So the
   line is the same on every visit and is stretched to fit every screen. It was drawn to stay clear of the projects and
   their names in the opening view of the graph, on a phone and on a desktop.
2. **Nodes.** `scatterNodes` tries random places and keeps those that are near enough to the line and not too near to
   another node. The room a node needs grows with its distance from the line.
3. **Triangles.** `triangulate` joins the nodes into triangles that never cross and are as far from slivers as the nodes
   allow (a Delaunay triangulation).
4. **Lines.** `joinTriangles` draws the whole centre line and the edges of the triangles around it. It leaves out edges that
   would cross the centre line, long ones that would bridge the open space beside the mesh, and some more by chance.

All lengths are shares of the reach, which follows the size of the screen (`reachOn`), so the mesh looks the same on a
phone and on a large screen.

A resize of up to a fifth of the width or height only stretches the mesh (`stretchMesh`), so it does not change shape when
the address bar of a phone slides away. A larger one builds a new mesh (`fitMesh`).

## How depth is drawn

Every node has a `depth` from 0, the farthest, to 1, the nearest. `scatterNodes` picks it at random, so near and far nodes
stand side by side, and the turns of the centre line have theirs in `centre-line.ts`. The mesh itself stays flat: only the
look of things follows from their depth.

`lookAtDepth` gives the size and the brightness at a depth. Sizes follow the rule of perspective, where something half as
far away looks twice as large, so most nodes are small and only a few are clearly large. `cutLinks` cuts every line into
pieces, one for each shade it passes through. Each piece is drawn as a taper with the right width at both ends, so a line
runs smoothly from far to near.

## How it moves

`swayMesh` moves every node along one random curve, `smoothNoise`. A node reads the curve at a place that depends on how far
down the line it is and on the time, so each node does what the one above it did a moment earlier.
The movement follows from the time alone, so nothing has to be updated from frame to frame and a slow frame changes
nothing.

Only the light of the cursor is remembered. `easeLights` brings the light of each node a step closer to its goal, which
depends on how near the cursor is. The step grows with the time since the last frame, so lights are as slow on every
screen. `findLit` picks the nodes that are lit and lets go of the line to a node the cursor has left behind, so no long
lines trail behind a fast cursor.

## How one frame is made

`NetworkAnimation` in `src/components/background-network/network-animation.ts` runs the loop. Each frame it moves the
nodes and the lights on (`swayMesh`, `easeLights`), finds the lit nodes (`findLit`) and draws from back to front with
`drawNetwork`: the lines from far to near, the lines to the cursor, the nodes, and the lit nodes once more to brighten
them.

The number of pieces is what a frame costs most, so a line is only cut where its shade changes. Each piece is filled on
its own, because one fill for pieces all over the screen is much slower, and so is a gradient for each line. The
canvas is drawn at up to twice its CSS size on sharp screens, and all drawing code works in CSS pixels.

The pointer is followed on the window, because the canvas lets pointer events pass through. A touch ends when the
finger lifts or the browser takes the gesture over for scrolling.

## Tuning

Every number that changes the feel is in `src/lib/network/network-settings.ts`.

| Setting | What it changes |
| --- | --- |
| `centreLine` | The turns of the centre line, in `centre-line.ts`. Keep the first just outside the left side and below the bar at the top of the page, and the last just below the bottom, so the ends never show. |
| `reachShare`, `leastReach` | How large the whole mesh is around its line, and how large at least on a small screen. |
| `fullReach` | Below this reach nodes and lines are drawn smaller. |
| `spread`, `spreadEdge` | How far from the line nodes go, and how uneven that edge is. |
| `lineRoom` | How near to the line a node may stand. |
| `nearRoom`, `farRoom` | How much room nodes have beside the line and at the spread. Less room gives more nodes. |
| `levels` | In how many steps the mesh fades on the way out. Each needs a look in `networkStyle`. |
| `dropChance` | How many lines are left out. |
| `rebuildShare` | How much a resize may change the width or height before a new mesh is built. |
| `sway`, `bendLength` | How far the nearest nodes swing, and how long each bend is. |
| `farSway` | How far the farthest nodes swing, as a share of the nearest. Lower gives a stronger sense of depth. |
| `swaySpeed`, `calmShare` | How fast bends run down the line, and the share of that with reduced motion. |
| `cursorDistance` | How near the cursor a node must be to light up and draw a line to it. It is a share of the reach, so it catches about as many nodes on a phone as on a desktop. |
| `lightTime` | How slowly nodes connect to the cursor and let go: the seconds for about two thirds of the way. |

`networkStyle` sets how everything looks. `line` and `point` are the colours of the lines and the nodes. `links` and
`nodes` hold one look for each level, from the centre line outwards: change their `opacity` to make the mesh dimmer or
brighter, and `width` and `radius` to make it finer or heavier. `lit` is how much a node next to the cursor brightens
and grows, and `cursorLink` is the look of the lines to the cursor. `depth` is how much larger and brighter than that
the farthest and the nearest things are drawn: move `far` and `near` further apart for more depth.

## Tests

`tests/network/` checks the maths. What must hold for every visit is checked on 36 random meshes over three screen
sizes: the centre line is always the same and stays clear of the bar at the top of the page, the mesh around it has no
holes and goes no further than the spread, nodes are crowded beside the line, and there are some at every depth. That
the centre line is whole and that no lines cross is also checked on screens of unusual shapes. The movement is checked
for running down the line, staying in its bounds and never jumping, and the lights of the cursor for being as slow at
every frame rate. Run them with `npm test`.
