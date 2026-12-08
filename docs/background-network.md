# Background network

The faint web of nodes and lines behind the whole site. It stays quiet until the cursor comes near. It is decoration only: screen readers skip it and clicks
pass straight through it to the page.

## What it does

- Nodes drift slowly in random directions and wrap around the edges of the screen.
- Two nodes closer than the link distance are joined by a line that fades as they move apart.
- Nodes near the cursor draw lines to it, and a node right by the cursor glows: it brightens and gains a soft halo,
  more the closer the cursor is. At rest the dots and lines are faint and small, so the project graph reads first.
- A moving cursor drags nearby nodes along, like a hand through water. Dragged nodes ease back to their cruising
  speed afterwards. A cursor that holds still pushes nothing, so nodes never pile up under it.
- The web keeps to the left and right sides of the screen. A clear band runs down the middle, so the project graph
  in front has a calm background. New nodes start on the sides, a node that drifts or is dragged into the band is
  pushed back out to the nearer side, and no line joins two nodes on opposite sides.
- The number of nodes follows the area of the sides, so a phone gets a light web and a wide screen a full one.
  Resizing the window keeps the existing nodes instead of reshuffling the web, and a kept node that the resized band
  now covers moves out to the nearer side.

## The clear band

`clearBand` in `src/lib/network/clear-band.ts` works out the band from the screen width: `clearBandShare` of it,
in the middle, but always leaving each side at least `minSideWidth`. On a 1440 pixel wide screen the band is 1037
pixels wide, and on a 390 pixel phone it is 210, leaving 90 on each side.

- **Placing.** New nodes and nodes moved out of the band are kept a margin away from it. The margin is the float
  distance, so a node of the calm web never floats into the band, but never more than half a side, so a narrow side
  still has room.
- **Pushing.** A drifting node inside the band speeds up towards the nearer side by `bandPush` pixels a second,
  every second. It turns round smoothly instead of bouncing off a hard edge, so the edge of the web looks loose.
- **Lines.** Two nodes on opposite sides are never joined. On a wide screen they are too far apart anyway, but on a
  phone the sides are closer than the link distance. Lines to the cursor still reach into the middle.

## Reduced motion

When the visitor's system asks for reduced motion, the web is calm. Nodes do not travel across the screen and the
cursor drags nothing. Instead each node floats gently around its own spot, at most 40 pixels away, on a slow loop of
about 21 seconds. Every node has its own pace and starting point, so the web looks like it hangs in water
rather than moving in step. The lines to the cursor and the glow are still drawn, because they follow the visitor's
own hand.

The floating is a deliberate choice: it keeps the site alive for visitors with reduced motion turned on, while
staying small and slow, far from the large or fast movement that setting exists to prevent.

On Windows, browsers report reduced motion to every site when **Settings, Ease of Access, Display,
Show animations in Windows** is off. To see the full animation on such a machine, turn that setting on.

## How one frame is made

`NetworkAnimation` in `src/components/background-network/network-animation.ts` runs the loop. Each frame it:

1. works out how many seconds passed since the last frame (at most 0.05, so a hidden tab does not make the web jump),
2. measures the cursor's speed from how far the pointer moved since the last frame,
3. moves the nodes with `stepNodes`, pushing any node inside the band back out (a calm web gets a frame of zero
   seconds, so nothing travels),
4. works out where to draw each node with `floatNodes` (only the calm web floats, the drifting web is drawn where it is),
5. finds the lines with `findLinks`, leaving out lines across the band,
6. finds the nodes near the cursor that glow with `findGlows`,
7. draws everything with `drawNetwork`, the glowing nodes last so their halo sits on top.

The pointer is followed on the window, because the canvas lets pointer events pass through. A touch ends when the
finger lifts or the browser takes the gesture over for scrolling.

The canvas is drawn at up to twice its CSS size on sharp screens, and all drawing code works in CSS pixels.

## Tuning

Every number that changes the feel is in `src/lib/network/network-settings.ts`.

| Setting | What it changes |
| --- | --- |
| `nodesPerMegapixel` | How dense the web is on the sides. The two sides of a 1440 by 900 screen are about 0.36 megapixels. |
| `minNodes`, `maxNodes` | The fewest nodes a small screen gets and the most a large one gets. |
| `minSpeed`, `maxSpeed` | The range of cruising speeds, in CSS pixels per second. |
| `maxDragSpeed` | The fastest a node can go when the cursor drags it. |
| `settleRate` | How quickly a dragged node slows back to cruising speed. Higher settles faster. |
| `linkDistance` | How close two nodes must be to get a line between them. |
| `cursorDistance` | How far the cursor reaches, for both its lines and its drag. |
| `glowReach` | How close the cursor must come to a node to make it glow. |
| `cursorFollow` | How strongly the cursor drags nodes. |
| `floatDistance` | How far a node of the calm web floats from its spot, in CSS pixels. |
| `floatSpeed` | How fast the calm web floats, in radians a second. 0.3 is one loop about every 21 seconds. |
| `clearBandShare` | How much of the screen width the clear band down the middle takes. 0 turns it off. |
| `minSideWidth` | The least width each side keeps, which narrows the band on small screens. |
| `bandPush` | How hard a node inside the band is pushed back out, in pixels a second, every second. |

`networkStyle` in the same file sets the colour, the node size and resting opacity, the opacity and width of both
kinds of line, and the glow: the opacity a fully lit node reaches and the width of its halo.

## Tests

`tests/network/` checks the maths with fixed numbers that can be worked out by hand: node counts for an area,
keeping nodes on resize, the clear band (its width, the margin, placing nodes on the sides, moving a node out,
pushing a drifting node out and leaving out lines across it), movement and wrapping, dragging by a moving cursor but not a still one, easing back to
cruising speed, which nodes get lines, which nodes glow and how strongly, and floating that stays within its distance, changes over time and does
not move neighbouring nodes in step. Run them with `npm test`.
