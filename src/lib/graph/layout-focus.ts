import { graphSettings, type GraphSettings } from "./graph-settings";
import { nudge } from "./nudge";
import type { FocusLayout, Neighbours, PlacedNeighbour, PlacedSatellite, Size } from "./graph-types";

// The room across is kept beside each node when fitting the picture. A ring node's label may sit beside it, so it
// needs the full room for a label, while a stacked node's label sits under it and needs only half a column.
type Placed = { neighbours: PlacedNeighbour[]; satellites: PlacedSatellite[]; roomAcross: number };

// Places the node in focus, its neighbours and their satellites on the screen. The neighbours go in a ring around
// the centre panel, the parent at the top and the children spread round the rest, and each neighbour's satellites
// fan out on its far side. The ring is stretched into an oval across the screen when that fits, and kept round when
// it does not. When the satellites do not fit on the screen, across or down, they are left out, and when the ring
// does not fit across either the neighbours go in a stack: the parent above the panel and the children in rows below
// it. The whole picture is then moved to sit in the middle of the screen, or as near it as fits. A picture taller
// than the screen starts at the top, and the layout's height says how far the page has to scroll to show all of it.
export function layoutFocus(
  neighbours: Neighbours,
  viewport: Size,
  panel: Size,
  settings: GraphSettings = graphSettings,
): FocusLayout {
  const placed = firstThatFits(
    ringOptions(neighbours, panel, settings),
    () => ({ neighbours: placeStack(neighbours, panel, viewport, settings), satellites: [], roomAcross: settings.stackColumn / 2 }),
    panel,
    viewport,
    settings,
  );
  return fitOnScreen(placed, panel, viewport, settings);
}

// RING
// Positions are relative to the middle of the panel until the picture is fitted to the screen.

// The ways to draw the ring, best first. Satellites matter more than the stretch, so the round ring with satellites
// comes before the oval without them.
function ringOptions(neighbours: Neighbours, panel: Size, settings: GraphSettings): { placed: Placed; fits: FitCheck }[] {
  const rings = [settings.ringStretch, 1].map((stretch) => placeRing(neighbours, panel, settings, stretch));
  return [
    ...rings.map((ring) => ({ placed: withSatellites(ring, neighbours, settings), fits: fitsBothWays })),
    ...rings.map((ring) => ({ placed: { neighbours: ring, satellites: [], roomAcross: settings.nodeRoomAcross }, fits: fitsAcross })),
  ];
}

function withSatellites(ring: PlacedNeighbour[], neighbours: Neighbours, settings: GraphSettings): Placed {
  return {
    neighbours: labelBesideFans(ring, neighbours.satelliteIds),
    satellites: placeSatellites(ring, neighbours.satelliteIds, settings),
    roomAcross: settings.nodeRoomAcross,
  };
}

function placeRing({ parentId, childIds }: Neighbours, panel: Size, settings: GraphSettings, stretch: number): PlacedNeighbour[] {
  const ids = parentId ? [parentId, ...childIds] : childIds;
  const slots = ringAngles(ids.length, parentId !== null);
  const turn = Math.min(settings.angleJitter, (Math.PI / Math.max(1, ids.length)) * 0.5);
  return ids.map((id, index) => {
    const angle = slots[index]! + nudge(id, "angle") * turn;
    const distance = ringDistance(angle, panel, settings) * (1 + Math.abs(nudge(id, "distance")) * settings.distanceJitter);
    return { id, x: Math.cos(angle) * distance * stretch, y: Math.sin(angle) * distance, angle, labelAngle: angle, isParent: id === parentId };
  });
}

// The slots are spread evenly round the circle. With a parent the first slot is straight up and belongs to it.
// Without one the first slot is straight down, so a single child hangs below the panel.
function ringAngles(count: number, hasParent: boolean): number[] {
  const start = hasParent ? -Math.PI / 2 : Math.PI / 2;
  return Array.from({ length: count }, (_, index) => start + (index / count) * 2 * Math.PI);
}

// A neighbour keeps the ring gap from the panel's edge in its direction, so it clears a wide panel at the sides
// and a short one above and below. The nudge only ever moves a neighbour outward, so it never comes closer.
function ringDistance(angle: number, panel: Size, settings: GraphSettings): number {
  return Math.max(settings.minRingRadius, edgeDistance(angle, panel) + settings.ringGap);
}

// How far the edge of the panel is from its middle in a direction.
function edgeDistance(angle: number, panel: Size): number {
  const across = Math.abs(Math.cos(angle));
  const down = Math.abs(Math.sin(angle));
  const toSide = across > 1e-9 ? panel.width / 2 / across : Infinity;
  const toTop = down > 1e-9 ? panel.height / 2 / down : Infinity;
  return Math.min(toSide, toTop);
}

// SATELLITES
// Each ring node's children fan out round the direction that points away from the centre, so they sit one level
// further out than the node itself. Each satellite's label sits on a spoke from its satellite, so the labels fan
// out like the satellites do and neighbours do not run into each other.

function placeSatellites(
  ring: PlacedNeighbour[],
  satelliteIds: Record<string, string[]>,
  settings: GraphSettings,
): PlacedSatellite[] {
  return ring.flatMap((owner) => {
    const ids = satelliteIds[owner.id] ?? [];
    const spread = Math.min(settings.satelliteMaxSpread, (ids.length - 1) * settings.satelliteStep);
    return ids.map((id, index) => {
      const even = ids.length === 1 ? owner.angle : owner.angle - spread / 2 + (index / (ids.length - 1)) * spread;
      const angle = even + nudge(id, "satellite") * settings.satelliteJitter;
      const distance = settings.satelliteDistance * (1 + nudge(id, "distance") * settings.distanceJitter);
      const x = owner.x + Math.cos(angle) * distance;
      const y = owner.y + Math.sin(angle) * distance;
      return { id, ownerId: owner.id, x, y, angle, labelAngle: spreadLabel(angle, owner.angle, spread) };
    });
  });
}

// The most a fan's labels are spread beyond its satellites, and the widest they spread, a half circle.
const MAX_LABEL_SPREAD = 3;
const LABEL_FAN = Math.PI;

// A satellite's label points along a spoke turned further from the middle of the fan than the satellite itself, so
// the labels fan out across up to a half circle. A narrow fan of two is spread up to three times, which puts the
// labels apart, and a wide fan only a little, which keeps the outer labels from turning back towards the panel.
function spreadLabel(angle: number, middle: number, spread: number): number {
  const turn = Math.atan2(Math.sin(angle - middle), Math.cos(angle - middle));
  const factor = spread > 0 ? Math.min(MAX_LABEL_SPREAD, LABEL_FAN / spread) : 1;
  return middle + turn * factor;
}

// A ring node's far side is taken by its satellites, so a node with satellites puts its label a quarter turn round
// instead, beside its fan.
function labelBesideFans(ring: PlacedNeighbour[], satelliteIds: Record<string, string[]>): PlacedNeighbour[] {
  return ring.map((node) =>
    (satelliteIds[node.id]?.length ?? 0) > 0 ? { ...node, labelAngle: labelBesideFan(node.angle) } : node,
  );
}

// Where the label of a node with satellites goes. A node above the panel puts it on its side that faces the middle of
// the screen, the one place clear of both its fan, which points outward, and the panel, which is below. Any other
// node turns its label a quarter round, the way that points away from the panel.
function labelBesideFan(angle: number): number {
  if (Math.sin(angle) < 0) return Math.cos(angle) < 0 ? 0 : Math.PI;
  const turned = angle - Math.PI / 2;
  return Math.sin(turned) * Math.sin(angle) < 0 ? angle + Math.PI / 2 : turned;
}

// CHOOSING WHAT FITS
// The ring is kept even when it runs off the top or bottom of a short screen, because the stack that replaces it is
// taller still. The satellites are left out first, since they reach furthest from the panel.

type FitCheck = (placed: Placed, panel: Size, viewport: Size, settings: GraphSettings) => boolean;

function firstThatFits(
  options: { placed: Placed; fits: FitCheck }[],
  fallback: () => Placed,
  panel: Size,
  viewport: Size,
  settings: GraphSettings,
): Placed {
  return options.find(({ placed, fits }) => fits(placed, panel, viewport, settings))?.placed ?? fallback();
}

function fitsBothWays(placed: Placed, panel: Size, viewport: Size, settings: GraphSettings): boolean {
  return fitsAcross(placed, panel, viewport, settings) && fitsDown(placed, panel, viewport, settings);
}

function fitsAcross({ neighbours, satellites, roomAcross }: Placed, panel: Size, viewport: Size, settings: GraphSettings): boolean {
  const span = spanOf([...neighbours, ...satellites].map((node) => node.x), panel.width / 2, roomAcross);
  return span.high - span.low <= viewport.width - 2 * settings.margin;
}

function fitsDown({ neighbours, satellites }: Placed, panel: Size, viewport: Size, settings: GraphSettings): boolean {
  const span = spanOf([...neighbours, ...satellites].map((node) => node.y), panel.height / 2, settings.nodeRoomDown);
  return span.high - span.low <= viewport.height - 2 * settings.margin - settings.hintRoom;
}

// STACK

function placeStack({ parentId, childIds }: Neighbours, panel: Size, viewport: Size, settings: GraphSettings): PlacedNeighbour[] {
  const perRow = Math.max(1, Math.floor((viewport.width - 2 * settings.margin) / settings.stackColumn));
  const parent = parentId
    ? [{ id: parentId, x: 0, y: -(panel.height / 2 + settings.ringGap), angle: -Math.PI / 2, labelAngle: -Math.PI / 2, isParent: true }]
    : [];
  const children = childIds.map((id, index) => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, childIds.length - row * perRow);
    const column = index % perRow;
    return {
      id,
      x: (column - (inRow - 1) / 2) * settings.stackColumn,
      y: panel.height / 2 + settings.ringGap + row * settings.stackRow,
      angle: Math.PI / 2,
      labelAngle: Math.PI / 2,
      isParent: false,
    };
  });
  return [...parent, ...children];
}

// FITTING TO THE SCREEN

type Span = { low: number; high: number };

function fitOnScreen({ neighbours, satellites, roomAcross }: Placed, panel: Size, viewport: Size, settings: GraphSettings): FocusLayout {
  const all = [...neighbours, ...satellites];
  const across = spanOf(all.map((node) => node.x), panel.width / 2, roomAcross);
  const down = spanOf(all.map((node) => node.y), panel.height / 2, settings.nodeRoomDown);
  const centre = {
    x: fitAxis(across, viewport.width, settings.margin, settings.margin),
    y: fitAxis(down, viewport.height, settings.margin, settings.margin + settings.hintRoom),
  };
  const move = <T extends { x: number; y: number }>(node: T): T => ({ ...node, x: node.x + centre.x, y: node.y + centre.y });
  return { centre, neighbours: neighbours.map(move), satellites: satellites.map(move), height: pictureHeight(down, viewport, settings) };
}

// The screen's height, or the picture's with its margins and the hint room when that is taller.
function pictureHeight(down: Span, viewport: Size, settings: GraphSettings): number {
  return Math.max(viewport.height, down.high - down.low + 2 * settings.margin + settings.hintRoom);
}

// How far the picture reaches on one axis from the middle of the panel, counting the panel and each node's room.
function spanOf(positions: number[], panelHalf: number, room: number): Span {
  return {
    low: Math.min(-panelHalf, ...positions.map((position) => position - room)),
    high: Math.max(panelHalf, ...positions.map((position) => position + room)),
  };
}

// Where the panel's middle goes on one axis: the middle of the screen, moved just enough to keep the picture inside
// the margins. The far margin is larger down the screen, to keep the hint clear. A picture larger than the screen
// starts at the top or left margin.
function fitAxis(span: Span, size: number, nearMargin: number, farMargin: number): number {
  const lowest = nearMargin - span.low;
  const highest = size - farMargin - span.high;
  if (highest < lowest) return lowest;
  return Math.min(highest, Math.max(lowest, size / 2));
}
