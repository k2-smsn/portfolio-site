# Background network

The faint web of nodes and lines behind the whole site. It is decoration only: screen readers skip it and clicks
pass straight through it to the page.

## What it does

- Nodes drift slowly in random directions and wrap around the edges of the screen.
- Two nodes closer than the link distance are joined by a line that fades as they move apart.
- Nodes near the cursor draw brighter lines to it.
- A moving cursor drags nearby nodes along, like a hand through water. Dragged nodes ease back to their cruising
  speed afterwards. A cursor that holds still pushes nothing, so nodes never pile up under it.
- The number of nodes follows the screen area, so a phone gets a light web and a wide screen a full one.
  Resizing the window keeps the existing nodes instead of reshuffling the web.

## Reduced motion

When the visitor's system asks for reduced motion, the web is calm. Nodes do not travel across the screen and the
cursor drags nothing. Instead each node floats gently around its own spot, at most 60 pixels away, on a slow loop of
about 14 seconds. Every node has its own pace and starting point, so the web looks like it hangs in water
rather than moving in step. The lines to the cursor are still drawn, because they follow the visitor's own hand.

The floating is a deliberate choice: it keeps the site alive for visitors with reduced motion turned on, while
staying small and slow, far from the large or fast movement that setting exists to prevent.

On Windows, browsers report reduced motion to every site when **Settings, Ease of Access, Display,
Show animations in Windows** is off. To see the full animation on such a machine, turn that setting on.

## How one frame is made

`NetworkAnimation` in `src/components/background-network/network-animation.ts` runs the loop. Each frame it:

1. works out how many seconds passed since the last frame (at most 0.05, so a hidden tab does not make the web jump),
2. measures the cursor's speed from how far the pointer moved since the last frame,
3. moves the nodes with `stepNodes` (a calm web gets a frame of zero seconds, so nothing travels),
4. works out where to draw each node with `floatNodes` (only the calm web floats, the drifting web is drawn where it is),
5. finds the lines with `findLinks`,
6. draws everything with `drawNetwork`.

The pointer is followed on the window, because the canvas lets pointer events pass through. A touch ends when the
finger lifts or the browser takes the gesture over for scrolling.

The canvas is drawn at up to twice its CSS size on sharp screens, and all drawing code works in CSS pixels.

## Tuning

Every number that changes the feel is in `src/lib/network/network-settings.ts`.

| Setting | What it changes |
| --- | --- |
| `nodesPerMegapixel` | How dense the web is. A 1440 by 900 screen is about 1.3 megapixels. |
| `minNodes`, `maxNodes` | The fewest nodes a small screen gets and the most a large one gets. |
| `minSpeed`, `maxSpeed` | The range of cruising speeds, in CSS pixels per second. |
| `maxDragSpeed` | The fastest a node can go when the cursor drags it. |
| `settleRate` | How quickly a dragged node slows back to cruising speed. Higher settles faster. |
| `linkDistance` | How close two nodes must be to get a line between them. |
| `cursorDistance` | How far the cursor reaches, for both its lines and its drag. |
| `cursorFollow` | How strongly the cursor drags nodes. |
| `floatDistance` | How far a node of the calm web floats from its spot, in CSS pixels. |
| `floatSpeed` | How fast the calm web floats, in radians a second. 0.45 is one loop about every 14 seconds. |

`networkStyle` in the same file sets the colour, the node size, and the opacity and width of both kinds of line.

## Tests

`tests/network/` checks the maths with fixed numbers that can be worked out by hand: node counts for an area,
keeping nodes on resize, movement and wrapping, dragging by a moving cursor but not a still one, easing back to
cruising speed, which nodes get lines, and floating that stays within its distance, changes over time and does
not move neighbouring nodes in step. Run them with `npm test`.
