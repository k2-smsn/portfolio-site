import { centreContent } from "./centre-content";
import { labelBesideFans } from "./fan-labels";
import { graphSettings, type GraphSettings } from "./graph-settings";
import type { FocusLayout, Neighbours, PlacedNeighbour, Point, Size } from "./graph-types";
import type { Cards, Frame, LayoutOption, Placed, Room } from "./layout-types";
import { neighbourExtent, satelliteExtent, type Extent } from "./node-extent";
import { nudge } from "./nudge";
import { placeCardRows, placeMarkerRows } from "./place-rows";
import { placeSatellites } from "./place-satellites";
import { ringDistance } from "./ring-distance";

// Places the node in focus, its neighbours and their satellites on the screen. A focus whose children are cards, or
// that has none, keeps the exact middle of the screen with its cards below it, and its parent makes way. Any other
// focus has its neighbours in a ring around the centre panel, the parent at the top and the children spread round the
// rest, and each neighbour's satellites fan out on its far side. The ring is stretched into an oval across the screen
// when that fits, and kept round when it does not. When the satellites do not fit on the screen, across or down, they
// are left out, and when the ring does not fit across either the neighbours go in a stack: the parent above the panel
// and the children in rows below it. That picture is then moved to sit in the middle of the screen, or as near it as
// fits. A picture taller than the screen starts at the top, and the layout's height says how far the page has to
// scroll to show all of it. Children named in `cardIds` are cards of size `card`. The children of a node are either
// all cards or all markers.
export function layoutFocus(
  neighbours: Neighbours,
  viewport: Size,
  panel: Size,
  settings: GraphSettings = graphSettings,
  card: Size = NO_CARD,
): FocusLayout {
  const frame = frameOf(neighbours, viewport, panel, settings, card);
  return centreContent(neighbours, frame) ?? fitOnScreen(placeAround(neighbours, frame), frame);
}

// The room that the nodes around the panel need on a screen of this size, from each edge of the panel to the edge of the
// screen. It leaves out centred content, so it is for a focus whose children are markers.
export function roomAroundPanel(neighbours: Neighbours, viewport: Size, panel: Size, settings: GraphSettings): Room {
  const frame = frameOf(neighbours, viewport, panel, settings, NO_CARD);
  return roomOf(placeAround(neighbours, frame), frame);
}

const NO_CARD: Size = { width: 0, height: 0 };

function frameOf(neighbours: Neighbours, viewport: Size, panel: Size, settings: GraphSettings, card: Size): Frame {
  return { panel, viewport, cards: { ids: new Set(neighbours.cardIds), size: card }, settings, labels: neighbours.labels };
}

// Cards and a parent on its own go straight to the stack, since only markers go round the panel.
function placeAround(neighbours: Neighbours, frame: Frame): Placed {
  const hasMarkers = neighbours.childIds.length > neighbours.cardIds.length;
  const stack = () => ({ neighbours: placeStack(neighbours, frame), satellites: [], stacked: true });
  return firstThatFits(hasMarkers ? ringOptions(neighbours, frame) : [], stack, frame);
}

// RING
// The ways to draw the ring, best first. Satellites matter more than the stretch, so the round ring with satellites
// comes before the oval without them.
function ringOptions(neighbours: Neighbours, frame: Frame): LayoutOption[] {
  const rings = [frame.settings.ringStretch, 1].map((stretch) => placeRing(neighbours, frame, stretch));
  return [
    ...rings.map((ring) => ({ placed: withSatellites(ring, neighbours, frame), fits: fitsBothWays })),
    ...rings.map((ring) => ({ placed: { neighbours: ring, satellites: [], stacked: false }, fits: fitsAcross })),
  ];
}

// Each neighbour with satellites moves its label beside its fan, clear of the satellites and the panel.
function withSatellites(ring: PlacedNeighbour[], neighbours: Neighbours, frame: Frame): Placed {
  const satellites = placeSatellites(ring, neighbours.satelliteIds, frame.settings);
  return { neighbours: labelBesideFans(ring, satellites, frame), satellites, stacked: false };
}

// The nudge only ever moves a neighbour outward, so it never comes closer to the panel than the ring distance.
function placeRing({ parentId, childIds }: Neighbours, { panel, settings }: Frame, stretch: number): PlacedNeighbour[] {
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

// CHOOSING WHAT FITS
// The ring is kept even when it runs off the top or bottom of a short screen, because the stack that replaces it is
// taller still. The satellites are left out first, since they reach furthest from the panel.

function firstThatFits(options: LayoutOption[], fallback: () => Placed, frame: Frame): Placed {
  return options.find(({ placed, fits }) => fits(placed, frame))?.placed ?? fallback();
}

function fitsBothWays(placed: Placed, frame: Frame): boolean {
  return fitsAcross(placed, frame) && fitsDown(placed, frame);
}

function fitsAcross(placed: Placed, frame: Frame): boolean {
  const span = spanAcross(placed, frame);
  return span.high - span.low <= frame.viewport.width - 2 * frame.settings.margin;
}

function fitsDown(placed: Placed, frame: Frame): boolean {
  const span = spanDown(placed, frame);
  return span.high - span.low <= frame.viewport.height - 2 * frame.settings.margin - frame.settings.hintRoom;
}

// STACK
// The parent straight above the panel and the children in rows below it, as many to a row as the screen holds.

function placeStack({ parentId, childIds, cardIds }: Neighbours, frame: Frame): PlacedNeighbour[] {
  const children = cardIds.length > 0 ? placeCardRows(childIds, frame) : placeMarkerRows(childIds, frame);
  return [...stackParent(parentId, frame), ...children];
}

function stackParent(parentId: string | null, { panel, settings }: Frame): PlacedNeighbour[] {
  if (!parentId) return [];
  return [{ id: parentId, x: 0, y: -(panel.height / 2 + settings.ringGap), angle: -Math.PI / 2, labelAngle: -Math.PI / 2, isParent: true }];
}

// FITTING TO THE SCREEN

type Span = { low: number; high: number };

function fitOnScreen(placed: Placed, frame: Frame): FocusLayout {
  const { viewport, panel } = frame;
  const room = roomOf(placed, frame);
  const centre = {
    x: fitAxis(viewport.width, panel.width, room.left, room.right),
    y: fitAxis(viewport.height, panel.height, room.above, room.below),
  };
  const move = <T extends Point>(node: T): T => ({ ...node, x: node.x + centre.x, y: node.y + centre.y });
  return {
    centre,
    neighbours: placed.neighbours.map(move),
    satellites: placed.satellites.map(move),
    height: Math.max(viewport.height, room.above + panel.height + room.below),
  };
}

// How far the nodes reach past each edge of the panel, with the margin the picture keeps from the edge of the screen. The
// room below is larger, to keep the hint clear.
function roomOf(placed: Placed, frame: Frame): Room {
  const { panel, settings } = frame;
  const across = spanAcross(placed, frame);
  const down = spanDown(placed, frame);
  return {
    left: -across.low - panel.width / 2 + settings.margin,
    right: across.high - panel.width / 2 + settings.margin,
    above: -down.low - panel.height / 2 + settings.margin,
    below: down.high - panel.height / 2 + settings.margin + settings.hintRoom,
  };
}

// How far the picture reaches across and down from the middle of the panel, counting the panel and how far each
// node reaches on each side.
function spanAcross(placed: Placed, frame: Frame): Span {
  const reaches = nodeReaches(placed, frame);
  return spanOf(
    reaches.map(({ at, extent }) => at.x - extent.left),
    reaches.map(({ at, extent }) => at.x + extent.right),
    frame.panel.width / 2,
  );
}

function spanDown(placed: Placed, frame: Frame): Span {
  const reaches = nodeReaches(placed, frame);
  return spanOf(
    reaches.map(({ at, extent }) => at.y - extent.up),
    reaches.map(({ at, extent }) => at.y + extent.down),
    frame.panel.height / 2,
  );
}

function spanOf(lows: number[], highs: number[], panelHalf: number): Span {
  return { low: Math.min(-panelHalf, ...lows), high: Math.max(panelHalf, ...highs) };
}

type Reach = { at: Point; extent: Extent };

// Every node with how far it reaches. A card reaches half its own size, a stacked node half a column across, and
// any other node as far as its label takes it.
function nodeReaches({ neighbours, satellites, stacked }: Placed, { cards, settings, labels }: Frame): Reach[] {
  return [
    ...neighbours.map((node) => ({ at: node, extent: neighbourReach(node, stacked, cards, settings, labels[node.id] ?? "") })),
    ...satellites.map((node) => ({ at: node, extent: satelliteExtent(node, labels[node.id] ?? "", settings) })),
  ];
}

function neighbourReach(node: PlacedNeighbour, stacked: boolean, cards: Cards, settings: GraphSettings, label: string): Extent {
  if (cards.ids.has(node.id)) return evenExtent(cards.size.width / 2, cards.size.height / 2);
  const extent = neighbourExtent(node, label, settings);
  return stacked ? { ...extent, left: settings.stackColumn / 2, right: settings.stackColumn / 2 } : extent;
}

function evenExtent(across: number, down: number): Extent {
  return { left: across, right: across, up: down, down };
}

// Where the panel's middle goes on one axis: the middle of the screen, moved just enough to leave the room the panel
// needs on either side. A picture larger than the screen starts at the top or left margin.
function fitAxis(size: number, panel: number, roomBefore: number, roomAfter: number): number {
  const lowest = roomBefore + panel / 2;
  const highest = size - roomAfter - panel / 2;
  if (highest < lowest) return lowest;
  return Math.min(highest, Math.max(lowest, size / 2));
}
