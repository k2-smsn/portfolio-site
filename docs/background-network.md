# Background network

A tree branch in wireframe that lies behind the whole site. A bright line winds through it from the top left to the bottom
right, always along the same way. Branches grow from the line in every direction, also towards the viewer and away. They
grow at random, so every visit has its own, and they slowly turn around the line, some one way and some the other, while
all of it sways. It is decoration only: screen readers skip it and clicks pass straight through it to the page.

The code calls all the nodes and lines together the mesh.

## What it does

- **Shape.** The centre line comes in from the left edge, just below the bar at the top of the page, and leaves through
  the bottom near the right corner. It is the main branch, and it gets thinner on the way. A branch grows from every
  turn of it, leans forward and forks into smaller ones. Every bend, fork and tip is a node. The nodes stand evenly
  around the line, and they get smaller towards the tips. Lines are straight and joints are sharp. Away from the
  branches the screen stays black.
- **Threads.** Fine lines join neighbouring nodes of different branches while those are near each other, so clean
  triangles form here and there. They fade in and out as the branches turn past each other. A node has three at most,
  and at any moment about half of the nodes have none, so the mesh stays open and still looks like a branch of a tree.
- **Look.** Thin lines and small round points on black, in the smoke white of the text but much fainter, so the white
  looks flat and muted. Nothing glows: the centre line stands out only because it is thicker and a little brighter.
- **Depth.** The branches stand all the way round the line, as on a real tree. One that comes towards the viewer gets
  larger and brighter, one that goes away gets smaller and fainter, and both look shorter than one that lies across. The
  centre line winds towards the viewer and away as well, so its branches are somewhat larger in some places than in
  others.
- **Movement.** The branches turn around the centre line, about once in half a minute, and each turns the other way than
  the ones next to it. So at any moment some come forward while others go behind. Slow bends run down the line. They
  move the line a little and carry the branches along, which sway more towards their tips. The branches are not stiff:
  their tips follow later than the rest, so they bend as they move. Near ones move further than far ones, as they would
  seem to in space. Nodes that pass in front of each other swerve a little, so two never look like one.
- **Cursor.** Nodes near the cursor grow and brighten up to full white, the more so the nearer they are. They light up
  slowly and fade as slowly when the cursor moves on or leaves. This is the only bright thing in the mesh.
- **Facing the cursor.** Branches in a wide area around the cursor turn around the line until they face it, and stay
  there while it does. Half a turn takes about five seconds, and the tips trail in after one or two more. They stop
  without a bounce. When the cursor moves on they go back to turning as before, from where they are.
- **Leaning to the cursor.** The same branches also lean towards the cursor a little, like soft rubber, and the centre
  line leans with them. The tips move the most, usually up to about 60 pixels on a desktop, and the line about 35. The
  lean builds up softly and settles as softly, in a little over two seconds.

## Staying in the background

The mesh is kept dim, and everything on the page lies above it and blocks it:

- Panels, cards, tiles and buttons have a solid background.
- Text that stands straight on the page has the `halo` class of `globals.css`, a patch of the page colour with soft
  edges.
- The canvas is fixed, and a fixed element is painted over content that is not positioned. Every page that shows it
  therefore has `relative` on its `main` element.

## Reduced motion

When the visitor's system asks for reduced motion, the branches turn and sway at less than half their speed
(`calmShare`). It still moves, because that keeps the site alive and is far from the large or fast movement that setting
exists to prevent. Branches turn and lean to the cursor as fast as without the setting, because that is slow and only
follows the visitor's own movement.

On Windows, browsers report reduced motion to every site when **Settings, Ease of Access, Display,
Show animations in Windows** is off. To see the full speed on such a machine, turn that setting on.

## How the mesh is built

`buildMesh` in `src/lib/network/build-mesh.ts` builds a mesh in space once for each visit.

1. **Centre line.** Its turns are the list in `centre-line.ts`, as shares of the width and the height of the screen. So
   the line is the same on every visit and is stretched to fit every screen. It was drawn to stay clear of the project
   nodes in the opening view of the graph, on a phone and on a desktop. It can pass behind the name of a project, where
   the mesh fades out.
2. **Into space.** `intoSpace` finds the place in space where each turn of the line is seen at its spot on the screen
   and at its depth.
3. **Branches.** `growBranches` grows a branch from every turn except the two ends. It leans forward off the line, and
   each one leaves on another side than the one before it, 2.4 radians further round. That is the angle between the
   leaves of most plants, and it never comes back to the same side. A branch bends a little at every joint, away from
   the fork that leaves it there. Forks grow by the same rules as the branches on the line. Forks get shorter and all
   parts thinner on the way to the tip. Branches far from the viewer are built larger than near ones, which makes up for
   a part of how small they look (`evenness`).
4. **Spreading out.** `spreadBranches` moves the nodes of the branches until they stand evenly. In each of 40 rounds,
   nodes that are nearer to each other than `nodeRoom` push each other away, and every piece of a branch pulls its two
   ends back to the length it grew with. Each node goes round the line on a circle, so what counts is how near two
   circles are. That keeps nodes apart all the way round. They only move along the line and towards it or away from it,
   so the branches still stand on all sides.
5. **Lines.** Every piece of the line and of the branches becomes a line between two nodes. These are always there.
6. **Threads.** `pickThreads` picks which nodes a thread may ever join. It takes the pairs of nodes whose ways around
   the line come near each other and leaves out those with another node between them, so threads hardly ever cross. Then
   it goes through them from the nearest on and keeps a pair while both nodes have fewer than `threadsPerNode`. Because
   the pick is made once, no thread jumps from one node to another.

All lengths are shares of the reach, which follows the size of the screen (`reachOn`), so the mesh looks the same on a
phone and on a large screen.

A resize of up to a fifth of the width or height only stretches the mesh (`stretchMesh`), so it does not change shape when
the address bar of a phone slides away. A larger one builds a new mesh (`fitMesh`).

## How depth is drawn

Every node has a `depth` from 0, the farthest, to 1, the nearest. Those of the turns of the centre line are in
`centre-line.ts`, and those of the branches follow from where they grow. The viewer looks at the middle of the screen, so
near things also move away from the middle and far ones towards it (`perspective.ts`). The mesh is built with the same
`depth` numbers as it is drawn with, so places and sizes always agree.

Each node also has a `thickness`, which is how thick its branch is there. A line runs from the thickness of one node to
that of the next, and a node is drawn as much smaller as its branch is thinner.

`lookAtDepth` gives the size and the brightness at a depth. Sizes follow the rule of perspective, where something half as
far away looks twice as large, so most nodes are small and only a few are clearly large. `cutLinks` cuts every line into
pieces, one for each shade it passes through. Each piece is drawn as a taper with the right width at both ends, so a line
runs smoothly from far to near.

## How it moves

Each frame moves the mesh in six steps.

1. **How far to turn.** `turnBranches` keeps the angle and the speed of each branch where it leaves the line, and the
   angle of its tip, which follows about `tipTime` later. Left alone, a branch roams around the line at `turnSpeed`, the
   other way than the one before it. The cursor has a hold on the branches around it, which is strongest next to it and
   fades out towards `faceDistance`. The stronger the hold, the more a branch turns towards the cursor instead of
   roaming. It goes the shortest way round, until the middle of all its joints is on the side of the line where the
   cursor is. The hold is also weak on branches with the cursor straight ahead or behind along the line, because no side
   of the line is nearer to it there.
2. **Turning.** `turnMesh` turns every branch around the part of the line it grows from. The further out a node is, the
   nearer its angle is to that of the tip, so the branch bends while it turns and straightens when it stops.
   `ontoScreen` works out where the viewer sees each node and how near it is. From there on the mesh is flat, and every
   node keeps its `depth` and how far `out` on its branches it is.
3. **Threads.** `showThreads` finds the picked pairs that are near each other at this moment. A thread shows fully up to
   half of `threadLength` and fades to nothing over the other half. The distance is measured in space, so two nodes that
   only look near each other, with one far behind the other, are not joined.
4. **Sway.** `swayMesh` moves all nodes along one random curve, `smoothNoise`. A node reads the curve at a place that
   depends on how far down the line and how far out on its branch it is, and on the time. So each part of the mesh does
   what the one before it did a moment earlier. The line swings by up to `lineSway`, and nodes swing more the further
   out they are. The curve has no corners and never halts, which keeps the movement even.
5. **Making room.** `keepApart` moves nodes apart that are nearer to each other on the screen than `nodeGap`. The
   branches turn in space, so nodes keep passing in front of each other, and without this two would often look like one.
   The push grows softly and is gone when two nodes are in the same spot, so they swerve around each other without a
   jump. The line keeps its place.
6. **Pull.** `pullMesh` leans the branches towards the cursor. Three things pull on every node: the cursor, the nodes
   that its branch joins it to, and its own place. The hold of the cursor is strongest on the nodes next to it and fades
   out towards `pullDistance`, so nothing leaps at a cursor that comes near. How far a node can go grows with how far
   out it is, so short branches are not torn out of shape. The nodes of the centre line can all go as far, `linePull`
   reaches at most, and hold on to their place more strongly, by `lineHold`. So the line follows less far than the tips.
   Threads do not pull, because they come and go. `easePulls` then lets the nodes follow the pull a little later. The
   pull alone would start at its full speed whenever the cursor moves.

The sway follows from the time alone. Three things are remembered from frame to frame: how each branch and its tip have
turned, how far the cursor has pulled each node and how far the node has followed, and how brightly the cursor lights it.

The speed of a branch never jumps. It comes closer to the wanted speed each frame, by a share that grows with the time since
the last frame, so the movement is about the same at every frame rate. Near its goal a branch slows down in time to stop
there, which is why nothing bounces. One frame never counts for more than a tenth of a second, so after a long pause
the branches go on from where they were.

A pulled node goes a share of the way each frame to where the three pulls balance, and never past that place, so the lean
does not bounce either. The distance to the cursor is taken from the places without the pull in them, or the pull would
chase itself.

`easeLights` brings the light of each node a step closer to its goal, which depends on how near the cursor is. The step
grows with the time since the last frame, so lights are as slow on every screen. `findLit` picks the nodes that are lit
enough to see.

## How one frame is made

`NetworkAnimation` in `src/components/background-network/network-animation.ts` runs the loop. Each frame it moves the
nodes and the lights on (`turnBranches`, `turnMesh`, `showThreads`, `swayMesh`, `keepApart`, `pullMesh`, `easePulls`,
`easeLights`), finds the lit nodes (`findLit`) and draws from back to front with `drawNetwork`: the lines from far to
near, the nodes, and the lit nodes once more to brighten them.

The number of pieces is what a frame costs most, so a line is only cut where its shade changes. Each piece is filled on
its own, because one fill for pieces all over the screen is much slower, and so is a gradient for each line. The
canvas is drawn at up to twice its CSS size on sharp screens, and all drawing code works in CSS pixels.

The pointer is followed on the window, because the canvas lets pointer events pass through. A touch ends when the
finger lifts or the browser takes the gesture over for scrolling.

## Tuning

Every number that changes the feel is in `src/lib/network/network-settings.ts`.

| Setting | What it changes |
| --- | --- |
| `centreLine` | The turns of the centre line, in `centre-line.ts`. Keep the first well outside the left side and below the bar at the top of the page, and the last well below the bottom, so the ends never show. |
| `reachShare`, `leastReach` | How large the whole mesh is around its line, and how large at least on a small screen. |
| `fullReach` | Below this reach nodes and lines are drawn smaller. |
| `eyeDistance` | How far away the viewer is. Less makes near branches larger against far ones, but the nearest ones soon reach far across the screen. |
| `lineTaper` | How thick the centre line is at its start and its end, and the branches and nodes there with it. |
| `branchTaper` | How much of its thickness a branch has left at its tip. The nodes get smaller with it. |
| `branchLength` | How long the branches on the centre line are. |
| `forkLength` | How long a fork is against what is left of its branch. |
| `lengthEdge` | How uneven the lengths are. |
| `branchJoints` | How many joints a branch on the line has, and then a fork of it. This sets how many nodes there are, because more joints also give more forks. A third number would give the forks forks of their own. Each entry is a level and needs a look in `networkStyle`. |
| `forkChance` | How often a joint has a fork. |
| `lean`, `leanEdge` | How far branches lean off the one they grow from, in radians, and how uneven that is. Less makes them hug it. |
| `crook` | How much a branch bends at every joint. |
| `evenness` | How much larger far branches are built, so that they do not look like tiny twigs. At 1 they look as long as near ones, at 0 as short as distance makes them. |
| `nodeRoom` | How much room every node keeps around it in space. More spreads the nodes more evenly, until there is no room left for it. |
| `nodeGap` | How near two nodes must be on the screen to make room for each other. At 0 they pass right in front of each other. |
| `threadLength` | How near each other two nodes must be for a thread to join them. More gives longer and more threads. |
| `threadsPerNode` | How many threads a node can have at most. At 0 there are none. |
| `rebuildShare` | How much a resize may change the width or height before a new mesh is built. |
| `turnSpeed` | How fast the branches roam around the line, in turns a second. |
| `tipTime` | How much later the tips follow, in seconds. More makes the branches softer, less makes them stiffer. |
| `sway` | How far a near node one reach out on a branch swings, on top of the line. |
| `lineSway` | How far the centre line swings where it is near the viewer. At 0 it keeps still. |
| `bendLength` | How long each bend is that runs down the line. |
| `farSway` | How far the farthest nodes swing, as a share of the nearest. Lower gives a stronger sense of depth. |
| `swaySpeed`, `calmShare` | How fast bends run down the line, and the share of that and of `turnSpeed` with reduced motion. |
| `cursorDistance` | How near the cursor a node must be to light up. It is a share of the reach, so it catches about as many nodes on a phone as on a desktop. |
| `lightTime` | How slowly nodes light up and fade: the seconds for about two thirds of the way. |
| `faceDistance` | How near the cursor a branch must leave the line to turn towards it. At the far end of this the hold is too weak to stop a branch from roaming. |
| `faceSpeed` | How fast branches turn towards the cursor at most, in turns a second. |
| `faceTime` | How gently they start and stop. More makes them softer and later. |
| `pullDistance` | How near the cursor a node must be to lean towards it. |
| `pullLength` | How far a node can lean, as a share of how far out it is. It gets to less than half of this, because the rest of its branch holds it back. |
| `pullGrip` | How strongly the cursor holds the nodes, against a strength of 1 for the lines of a branch. More brings them closer, but bends the branches more. At 0 nothing leans. |
| `pullHold` | How strongly nodes hold on to their own place. Less makes the lean larger and the way home slower. |
| `lineHold` | The same for the centre line. Less makes it follow further and come home slower. |
| `linePull` | How far the cursor can draw the centre line, in reaches. It gets to about a quarter of this. At 0 only its branches drag it along, which can hardly be seen next to the sway. |
| `pullTime` | How slowly the pull builds up and fades. Twice as much takes twice as long. |
| `leanTime` | How much later the nodes follow the pull, in seconds. More makes the lean start and stop more softly. |

`networkStyle` sets how everything looks. `line` and `point` are the colours of the lines and the nodes. `links` and
`nodes` hold one look for each level, from the centre line outwards: change their `opacity` to make the mesh dimmer or
brighter, and `width` and `radius` to make it finer or heavier. `lit` is how much a node next to the cursor brightens
and by what share of its size it grows. `depth`, at the top of the file, is how much larger and brighter than that the
farthest and the nearest things are drawn: move `far` and `near` further apart for more depth.

## Tests

`tests/network/` checks the maths. What must hold for every visit is checked on 72 random meshes over six screen sizes,
some of unusual shapes: the centre line is always the same, whole and clear of the bar at the top of the page, every
branch leads back to it, there are branches nearer and farther than the line, and they stay around it. The growth is
checked in space: branches lean forward, stand on all sides of the line, and get thinner and shorter towards the tips.
The spreading is checked for leaving hardly any nodes close together, for keeping the length of the pieces and the side
on which each node stands, and for settling. The threads are checked for joining only neighbours that no branch joins,
for keeping to their number for each node, for leaving many nodes without one at any moment, and for coming and going
without jumps. The perspective is checked for making near things large and for leaving the centre line where it was
drawn. The turning is checked for leaving the line in its place, for coming round to the start, and for having branches
that come and others that go at any moment. The branches are checked for roaming opposite ways, for facing the cursor
wherever it is near, for never turning past it and back, for keeping to their top speed without jumps, for roaming on
when it is gone, for tips that follow later and never the wrong way, and for being about as fast at every frame rate.
The sway is checked for running down the line, for moving the line less than the branches and never apart from them, for
staying in its bounds and never jumping. The room that nodes make is checked for leaving the line and far nodes alone
and for never jumping while one node passes another. The pull is checked for moving tips the most and the line far
enough to be seen, for keeping the ends of the line off the screen, for never bouncing or going past its limit, for
coming home, and for bending branches without pulling them out of shape. The lights of the cursor are checked for being as slow at every frame rate. Run them with `npm test`.