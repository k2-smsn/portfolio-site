import { graphSettings, type GraphSettings } from "./graph-settings";
import { nudge } from "./nudge";
import type { FocusLayout, Neighbours, PlacedNeighbour, PlacedSatellite, Size } from "./graph-types";

type Placed = { neighbours: PlacedNeighbour[]; satellites: PlacedSatellite[] };

// Places the node in focus, its neighbours and their satellites on the screen. The neighbours go in a ring around
// the centre panel, the parent at the top and the children spread round the rest, and each neighbour's satellites
// fan out on its far side. When the satellites do not fit on the screen, across or down, they are left out, and when
// the ring does not fit across it either the neighbours go in a stack: the parent above the panel and the children in rows below it.
// The whole picture is then moved to sit in the middle of the screen, or as near it as fits.
export function layoutFocus(
  neighbours: Neighbours,
  viewport: Size,
  panel: Size,
  settings: GraphSettings = graphSettings,
): FocusLayout {
  const ring = placeRing(neighbours, panel, settings);
  const withSatellites = {
    neighbours: labelBesideFans(ring, neighbours.satelliteIds),
    satellites: placeSatellites(ring, neighbours.satelliteIds, settings),
  };
  const placed = firstThatFits(
    [
      { placed: withSatellites, fits: fitsBothWays },
      { placed: { neighbours: ring, satellites: [] }, fits: fitsAcross },
    ],
    () => ({ neighbours: placeStack(neighbours, panel, viewport, settings), satellites: [] }),
    panel,
    viewport,
    settings,
  );
  return fitOnScreen(placed, panel, viewport, settings);
}

// RING
// Positions are relative to the middle of the panel until the picture is fitted to the screen.

function placeRing({ parentId, childIds }: Neighbours, panel: Size, settings: GraphSettings): PlacedNeighbour[] {
  const ids = parentId ? [parentId, ...childIds] : childIds;
  const slots = ringAngles(ids.length, parentId !== null);
  const turn = Math.min(settings.angleJitter, (Math.PI / Math.max(1, ids.length)) * 0.5);
  return ids.map((id, index) => {
    const angle = slots[index]! + nudge(id, "angle") * turn;
    const distance = ringDistance(angle, panel, settings) * (1 + Math.abs(nudge(id, "distance")) * settings.distanceJitter);
    return { id, x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, angle, labelAngle: angle, isParent: id === parentId };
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
// further out than the node itself.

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
      return { id, ownerId: owner.id, x, y, angle, labelAngle: spreadLabel(angle, owner.angle) };
    });
  });
}

// A satellite's label turns three times as far from the middle of its fan as the satellite itself, up to a right
// angle. The middle satellite keeps its label on the far side, and the others put theirs out to the sides, so
// neighbouring labels do not run into each other.
function spreadLabel(angle: number, middle: number): number {
  const turn = Math.atan2(Math.sin(angle - middle), Math.cos(angle - middle));
  return middle + Math.max(-Math.PI / 2, Math.min(Math.PI / 2, turn * 3));
}

// A ring node's far side is taken by its satellites, so a node with satellites puts its label a quarter turn round
// instead, beside its fan.
function labelBesideFans(ring: PlacedNeighbour[], satelliteIds: Record<string, string[]>): PlacedNeighbour[] {
  return ring.map((node) =>
    (satelliteIds[node.id]?.length ?? 0) > 0 ? { ...node, labelAngle: node.angle - Math.PI / 2 } : node,
  );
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

function fitsAcross({ neighbours, satellites }: Placed, panel: Size, viewport: Size, settings: GraphSettings): boolean {
  const span = spanOf([...neighbours, ...satellites].map((node) => node.x), panel.width / 2, settings.nodeRoom);
  return span.high - span.low <= viewport.width - 2 * settings.margin;
}

function fitsDown({ neighbours, satellites }: Placed, panel: Size, viewport: Size, settings: GraphSettings): boolean {
  const span = spanOf([...neighbours, ...satellites].map((node) => node.y), panel.height / 2, settings.nodeRoom);
  return span.high - span.low <= viewport.height - 2 * settings.margin;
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

function fitOnScreen({ neighbours, satellites }: Placed, panel: Size, viewport: Size, settings: GraphSettings): FocusLayout {
  const all = [...neighbours, ...satellites];
  const centre = {
    x: fitAxis(spanOf(all.map((node) => node.x), panel.width / 2, settings.nodeRoom), viewport.width, settings.margin),
    y: fitAxis(spanOf(all.map((node) => node.y), panel.height / 2, settings.nodeRoom), viewport.height, settings.margin),
  };
  const move = <T extends { x: number; y: number }>(node: T): T => ({ ...node, x: node.x + centre.x, y: node.y + centre.y });
  return { centre, neighbours: neighbours.map(move), satellites: satellites.map(move) };
}

// How far the picture reaches on one axis from the middle of the panel, counting the panel and each node's room.
function spanOf(positions: number[], panelHalf: number, room: number): Span {
  return {
    low: Math.min(-panelHalf, ...positions.map((position) => position - room)),
    high: Math.max(panelHalf, ...positions.map((position) => position + room)),
  };
}

// Where the panel's middle goes on one axis: the middle of the screen, moved just enough to keep the picture inside
// the margins. A picture larger than the screen starts at the top or left margin.
function fitAxis(span: Span, size: number, margin: number): number {
  const lowest = margin - span.low;
  const highest = size - margin - span.high;
  if (highest < lowest) return lowest;
  return Math.min(highest, Math.max(lowest, size / 2));
}
