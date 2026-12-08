import { graphSettings, type GraphSettings } from "./graph-settings";
import { nudge } from "./nudge";
import type { FocusLayout, Neighbours, PlacedNeighbour, PlacedSatellite, Point, Size } from "./graph-types";

// The room across is kept beside each node when fitting the picture. A ring node's label may sit beside it, so it
// needs the full room for a label, while a stacked node's label sits under it and needs only half a column. A card
// has no label and keeps half its own size as its room, wherever it is.
type Placed = { neighbours: PlacedNeighbour[]; satellites: PlacedSatellite[]; roomAcross: number };

// The neighbours drawn as cards, and the size every card is drawn at.
type Cards = { ids: Set<string>; size: Size };

// Places the node in focus, its neighbours and their satellites on the screen. The neighbours go in a ring around
// the centre panel, the parent at the top and the children spread round the rest, and each neighbour's satellites
// fan out on its far side. The ring is stretched into an oval across the screen when that fits, and kept round when
// it does not. When the satellites do not fit on the screen, across or down, they are left out, and when the ring
// does not fit across either the neighbours go in a stack: the parent above the panel and the children in rows below
// it. The whole picture is then moved to sit in the middle of the screen, or as near it as fits. A picture taller
// than the screen starts at the top, and the layout's height says how far the page has to scroll to show all of it.
// Children named in `cardIds` are cards of size `card`, which keep the ring gap from the panel with their own edge.
export function layoutFocus(
  neighbours: Neighbours,
  viewport: Size,
  panel: Size,
  settings: GraphSettings = graphSettings,
  card: Size = NO_CARD,
): FocusLayout {
  const cards = { ids: new Set(neighbours.cardIds), size: card };
  const placed = firstThatFits(
    ringOptions(neighbours, panel, cards, settings),
    () => ({ neighbours: placeStack(neighbours, panel, viewport, cards, settings), satellites: [], roomAcross: settings.stackColumn / 2 }),
    { panel, viewport, cards, settings },
  );
  return fitOnScreen(placed, { panel, viewport, cards, settings });
}

const NO_CARD: Size = { width: 0, height: 0 };

// Everything the fit checks and the fitting to the screen need besides the placed nodes.
type Frame = { panel: Size; viewport: Size; cards: Cards; settings: GraphSettings };

// RING
// Positions are relative to the middle of the panel until the picture is fitted to the screen.

// The ways to draw the ring, best first. Satellites matter more than the stretch, so the round ring with satellites
// comes before the oval without them.
function ringOptions(neighbours: Neighbours, panel: Size, cards: Cards, settings: GraphSettings): { placed: Placed; fits: FitCheck }[] {
  const rings = [settings.ringStretch, 1].map((stretch) => placeRing(neighbours, panel, cards, settings, stretch));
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

function placeRing(
  { parentId, childIds }: Neighbours,
  panel: Size,
  cards: Cards,
  settings: GraphSettings,
  stretch: number,
): PlacedNeighbour[] {
  const ids = parentId ? [parentId, ...childIds] : childIds;
  const slots = ringAngles(ids.length, parentId !== null);
  const turn = Math.min(settings.angleJitter, (Math.PI / Math.max(1, ids.length)) * 0.5);
  return ids.map((id, index) => {
    const angle = slots[index]! + nudge(id, "angle") * turn;
    const reach = cardReach(id, angle, cards);
    const distance = ringDistance(angle, panel, reach, settings) * (1 + Math.abs(nudge(id, "distance")) * settings.distanceJitter);
    return { id, x: Math.cos(angle) * distance * stretch, y: Math.sin(angle) * distance, angle, labelAngle: angle, isParent: id === parentId };
  });
}

// The slots are spread evenly round the circle. With a parent the first slot is straight up and belongs to it.
// Without one the first slot is straight down, so a single child hangs below the panel.
function ringAngles(count: number, hasParent: boolean): number[] {
  const start = hasParent ? -Math.PI / 2 : Math.PI / 2;
  return Array.from({ length: count }, (_, index) => start + (index / count) * 2 * Math.PI);
}

// How far a card reaches from its middle back towards the panel, so its edge, not its middle, keeps the ring gap.
// A marker reaches nowhere.
function cardReach(id: string, angle: number, cards: Cards): number {
  return cards.ids.has(id) ? edgeDistance(angle, cards.size) : 0;
}

// A neighbour keeps the ring gap from the panel's edge in its direction, so it clears a wide panel at the sides
// and a short one above and below. The nudge only ever moves a neighbour outward, so it never comes closer.
function ringDistance(angle: number, panel: Size, reach: number, settings: GraphSettings): number {
  return Math.max(settings.minRingRadius, edgeDistance(angle, panel) + settings.ringGap + reach);
}

// How far the edge of a box is from its middle in a direction.
function edgeDistance(angle: number, box: Size): number {
  const across = Math.abs(Math.cos(angle));
  const down = Math.abs(Math.sin(angle));
  const toSide = across > 1e-9 ? box.width / 2 / across : Infinity;
  const toTop = down > 1e-9 ? box.height / 2 / down : Infinity;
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

type FitCheck = (placed: Placed, frame: Frame) => boolean;

function firstThatFits(options: { placed: Placed; fits: FitCheck }[], fallback: () => Placed, frame: Frame): Placed {
  return options.find(({ placed, fits }) => fits(placed, frame))?.placed ?? fallback();
}

function fitsBothWays(placed: Placed, frame: Frame): boolean {
  return fitsAcross(placed, frame) && fitsDown(placed, frame);
}

function fitsAcross(placed: Placed, { panel, viewport, cards, settings }: Frame): boolean {
  const span = spanAcross(placed, panel, cards);
  return span.high - span.low <= viewport.width - 2 * settings.margin;
}

function fitsDown(placed: Placed, { panel, viewport, cards, settings }: Frame): boolean {
  const span = spanDown(placed, panel, cards, settings);
  return span.high - span.low <= viewport.height - 2 * settings.margin - settings.hintRoom;
}

// STACK
// Card children sit in a grid of cells as big as a card with the card gap between them, the first row a ring gap
// below the panel's edge. Other children sit in columns and rows of the stack's own size. A row of cards needs no
// gap after its last card, so `lastGap` is given back when counting how many cards fit in a row.

type StackCell = { column: number; row: number; firstRow: number; lastGap: number };

function placeStack({ parentId, childIds }: Neighbours, panel: Size, viewport: Size, cards: Cards, settings: GraphSettings): PlacedNeighbour[] {
  const cell = stackCell(childIds, panel, cards, settings);
  const perRow = Math.max(1, Math.floor((viewport.width - 2 * settings.margin + cell.lastGap) / cell.column));
  const parent = parentId
    ? [{ id: parentId, x: 0, y: -(panel.height / 2 + settings.ringGap), angle: -Math.PI / 2, labelAngle: -Math.PI / 2, isParent: true }]
    : [];
  const children = childIds.map((id, index) => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, childIds.length - row * perRow);
    const column = index % perRow;
    return {
      id,
      x: (column - (inRow - 1) / 2) * cell.column,
      y: cell.firstRow + row * cell.row,
      angle: Math.PI / 2,
      labelAngle: Math.PI / 2,
      isParent: false,
    };
  });
  return [...parent, ...children];
}

function stackCell(childIds: string[], panel: Size, cards: Cards, settings: GraphSettings): StackCell {
  const firstRow = panel.height / 2 + settings.ringGap;
  if (!childIds.some((id) => cards.ids.has(id))) {
    return { column: settings.stackColumn, row: settings.stackRow, firstRow, lastGap: 0 };
  }
  return {
    column: cards.size.width + settings.cardGap,
    row: cards.size.height + settings.cardGap,
    firstRow: firstRow + cards.size.height / 2,
    lastGap: settings.cardGap,
  };
}

// FITTING TO THE SCREEN

type Span = { low: number; high: number };

function fitOnScreen(placed: Placed, { panel, viewport, cards, settings }: Frame): FocusLayout {
  const across = spanAcross(placed, panel, cards);
  const down = spanDown(placed, panel, cards, settings);
  const centre = {
    x: fitAxis(across, viewport.width, settings.margin, settings.margin),
    y: fitAxis(down, viewport.height, settings.margin, settings.margin + settings.hintRoom),
  };
  const move = <T extends Point>(node: T): T => ({ ...node, x: node.x + centre.x, y: node.y + centre.y });
  return {
    centre,
    neighbours: placed.neighbours.map(move),
    satellites: placed.satellites.map(move),
    height: pictureHeight(down, viewport, settings),
  };
}

// The screen's height, or the picture's with its margins and the hint room when that is taller.
function pictureHeight(down: Span, viewport: Size, settings: GraphSettings): number {
  return Math.max(viewport.height, down.high - down.low + 2 * settings.margin + settings.hintRoom);
}

// How far the picture reaches across from the middle of the panel, counting the panel and each node's room.
function spanAcross({ neighbours, satellites, roomAcross }: Placed, panel: Size, cards: Cards): Span {
  const nodes = [...neighbours, ...satellites];
  const rooms = nodes.map((node) => (cards.ids.has(node.id) ? cards.size.width / 2 : roomAcross));
  return spanOf(nodes.map((node) => node.x), rooms, panel.width / 2);
}

// How far the picture reaches down from the middle of the panel, counting the panel and each node's room.
function spanDown({ neighbours, satellites }: Placed, panel: Size, cards: Cards, settings: GraphSettings): Span {
  const nodes = [...neighbours, ...satellites];
  const rooms = nodes.map((node) => (cards.ids.has(node.id) ? cards.size.height / 2 : settings.nodeRoomDown));
  return spanOf(nodes.map((node) => node.y), rooms, panel.height / 2);
}

function spanOf(positions: number[], rooms: number[], panelHalf: number): Span {
  return {
    low: Math.min(-panelHalf, ...positions.map((position, index) => position - rooms[index]!)),
    high: Math.max(panelHalf, ...positions.map((position, index) => position + rooms[index]!)),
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
