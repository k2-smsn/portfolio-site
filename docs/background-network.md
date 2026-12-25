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
- **Cursor.** Nodes near the cursor grow and brighten up to full white, the more so the nearer they are. They light up
  slowly and fade as slowly when the cursor moves on or leaves. This is the only bright thing in the mesh.
- **Pull.** The mesh behaves like a net of rubber. The nodes in a wide area around the cursor follow it and drag the centre
  line along. They follow closely at first and resist more the further they are stretched: about 130 pixels at most on a
  desktop and 55 on a phone, and the line a little less. All of it is slow. It takes about two seconds to get there, and
  when the cursor moves on everything glides home without a bounce.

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
The pull of the cursor is the same as without the setting, because it is small and only follows the visitor's own movement.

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
The sway follows from the time alone, so nothing has to be updated from frame to frame and a slow frame changes
nothing.

Two things are remembered from frame to frame: how far the cursor has pulled each node, and how brightly it lights it.

`pullMesh` moves the net of rubber on. Three things pull on every node: the cursor, the nodes it is joined to, and its own
place. The hold of the cursor is strongest on the nodes next to it and fades out towards `pullDistance`, so nothing leaps
at a cursor that comes near. Its hold on the centre line is weaker, so the nodes go first and the line comes behind
them. Without any hold on the line, nodes would slide across it.

Each frame a node goes a share of the way to where the three pulls balance. It never goes past that place, which is why
nothing bounces and why a long pause cannot throw the mesh off. The share grows with the time since the last frame, so the
movement is about as slow at every frame rate. The distance to the cursor is taken from the places the sway gives, without
the pull in them, or the pull would chase itself.

`easeLights` brings the light of each node a step closer to its goal, which
depends on how near the cursor is. The step grows with the time since the last frame, so lights are as slow on every
screen. `findLit` picks the nodes that are lit enough to see.

## How one frame is made

`NetworkAnimation` in `src/components/background-network/network-animation.ts` runs the loop. Each frame it moves the
nodes and the lights on (`swayMesh`, `pullMesh`, `easeLights`), finds the lit nodes (`findLit`) and draws from back to front with
`drawNetwork`: the lines from far to near, the nodes, and the lit nodes once more to brighten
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
| `centreLine` | The turns of the centre line, in `centre-line.ts`. Keep the first well outside the left side and below the bar at the top of the page, and the last well below the bottom, so the ends never show, even when the cursor pulls them. |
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
| `cursorDistance` | How near the cursor a node must be to light up. It is a share of the reach, so it catches about as many nodes on a phone as on a desktop. |
| `lightTime` | How slowly nodes light up and fade: the seconds for about two thirds of the way. |
| `pullDistance` | How near the cursor a node must be to follow it. |
| `pullLength` | How far a node can follow. It gets to about a third of this, because the rest of the mesh holds it back. |
| `pullGrip` | How strongly the cursor holds the nodes, against a strength of 1 for the lines between nodes. More brings them closer, but folds the mesh sooner. A weak hold over a wide `pullDistance` moves the mesh the furthest without folds. |
| `lineGrip` | How strongly the cursor holds the centre line itself. At 0 only the nodes move it, and it moves less and nodes slide across it. At the strength of `pullGrip` it no longer trails behind them. |
| `pullHold` | How strongly nodes hold on to their own place. Less drags more of the mesh along and makes the way home slower. |
| `pullTime` | How slowly all of it moves. Twice as much takes twice as long. |

`networkStyle` sets how everything looks. `line` and `point` are the colours of the lines and the nodes. `links` and
`nodes` hold one look for each level, from the centre line outwards: change their `opacity` to make the mesh dimmer or
brighter, and `width` and `radius` to make it finer or heavier. `lit` is how much a node next to the cursor brightens
and grows. `depth` is how much larger and brighter than that
the farthest and the nearest things are drawn: move `far` and `near` further apart for more depth.

## Tests

`tests/network/` checks the maths. What must hold for every visit is checked on 36 random meshes over three screen
sizes: the centre line is always the same and stays clear of the bar at the top of the page, the mesh around it has no
holes and goes no further than the spread, nodes are crowded beside the line, and there are some at every depth. That
the centre line is whole and that no lines cross is also checked on screens of unusual shapes. The movement is checked
for running down the line, staying in its bounds and never jumping, and the lights of the cursor for being as slow at
every frame rate. The pull is checked for moving
the nodes first and the line after them, for never bouncing or going past its limit, for coming home, for being about as
slow at every frame rate, for hardly ever folding the mesh, and for never showing the ends of the
line. Run them with `npm test`.
