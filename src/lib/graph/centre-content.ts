import type { FocusLayout, Neighbours, PlacedNeighbour, Point } from "./graph-types";
import type { Frame } from "./layout-types";
import type { Box } from "./node-extent";
import { placeParent, type Content, type ParentGroup } from "./place-parent";
import { placeCardRows } from "./place-rows";

// CENTRED CONTENT
// With a branch or a snippet in focus, the panel and its cards are there to be read, so together they sit in the exact
// middle of the screen, and the parent, the only other node, makes way for them. It gives null for a focus with
// children drawn as markers, which needs a ring, and for content that leaves too little room above it for the parent.
export function centreContent(neighbours: Neighbours, frame: Frame): FocusLayout | null {
  if (!hasOnlyCards(neighbours, frame)) return null;
  const cards = placeCardRows(neighbours.childIds, frame);
  const content = { centre: panelCentre(cards, frame), boxes: contentBoxes(cards, frame) };
  if (!hasRoomAbove(content, frame)) return null;
  const group = neighbours.parentId ? placeParent(neighbours.parentId, neighbours, content, frame) : null;
  return layoutAround(content.centre, cards, group, frame);
}

function hasOnlyCards({ childIds }: Neighbours, { cards }: Frame): boolean {
  return childIds.every((id) => cards.ids.has(id));
}

// The middle of the panel on the screen that puts the panel and its cards, taken together, in the middle.
function panelCentre(cards: PlacedNeighbour[], { panel, cards: { size }, viewport }: Frame): Point {
  const end = Math.max(panel.height / 2, ...cards.map((card) => card.y + size.height / 2));
  return { x: viewport.width / 2, y: (viewport.height + panel.height / 2 - end) / 2 };
}

function contentBoxes(cards: PlacedNeighbour[], { panel, cards: { size } }: Frame): Box[] {
  return [boxOf({ x: 0, y: 0 }, panel), ...cards.map((card) => boxOf(card, size))];
}

function boxOf({ x, y }: Point, { width, height }: { width: number; height: number }): Box {
  return { left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2 };
}

// The room above the content is the same as below it, so it has to hold the parent's hit area and also the hint.
function hasRoomAbove({ centre }: Content, { panel, settings }: Frame): boolean {
  return centre.y - panel.height / 2 >= Math.max(2 * settings.nodeReach, settings.margin + settings.hintRoom);
}

// The parent comes first, so the keyboard reaches it before the cards.
function layoutAround(centre: Point, cards: PlacedNeighbour[], group: ParentGroup | null, { viewport }: Frame): FocusLayout {
  const move = <T extends Point>(node: T): T => ({ ...node, x: node.x + centre.x, y: node.y + centre.y });
  return {
    centre,
    neighbours: [...(group ? [group.parent] : []), ...cards].map(move),
    satellites: (group?.satellites ?? []).map(move),
    height: viewport.height,
  };
}
