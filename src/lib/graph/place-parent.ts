import { labelBesideFans } from "./fan-labels";
import type { Neighbours, PlacedNeighbour, PlacedSatellite, Point } from "./graph-types";
import type { Frame } from "./layout-types";
import { boxAround, neighbourLabelBox, overlaps, satelliteExtent, type Box } from "./node-extent";
import { placeSatellites } from "./place-satellites";
import { ringDistance } from "./ring-distance";

// Where the content sits: the middle of the panel on the screen, and the boxes of the panel and its cards.
export type Content = { centre: Point; boxes: Box[] };

export type ParentGroup = { parent: PlacedNeighbour; satellites: PlacedSatellite[] };

// THE PARENT OF CENTRED CONTENT
// The parent makes way for content that keeps the middle of the screen. With its satellites it goes straight above the
// panel, or bends round to the left of it when they do not fit there. When they fit in neither place, it goes alone
// right above the panel.
export function placeParent(parentId: string, { satelliteIds }: Neighbours, content: Content, frame: Frame): ParentGroup {
  return bendWithSatellites(parentId, satelliteIds, content, frame) ?? { parent: placeAlone(parentId, content, frame), satellites: [] };
}

// WITH SATELLITES
// The turns away from straight up that are tried, in degrees. After none come only those beside the panel, down to level
// with its middle. What fits in between changes with the names of the satellites, so the parent would sit somewhere else
// in every branch of a project.

const BENDS = [0, 75, 80, 85, 90];

function bendWithSatellites(parentId: string, satelliteIds: Record<string, string[]>, content: Content, frame: Frame): ParentGroup | null {
  if (!satelliteIds[parentId]?.length) return null;
  const groups = BENDS.map((bend) => groupAt(parentId, (-(90 + bend) * Math.PI) / 180, satelliteIds, frame));
  return groups.find((group) => isClear(group, content, frame)) ?? null;
}

function groupAt(id: string, angle: number, satelliteIds: Record<string, string[]>, frame: Frame): ParentGroup {
  const distance = ringDistance(angle, frame.panel, frame.settings);
  const x = Math.cos(angle) * distance * frame.settings.ringStretch;
  const node = { id, x, y: Math.sin(angle) * distance, angle, labelAngle: angle, isParent: true };
  const satellites = placeSatellites([node], satelliteIds, frame.settings);
  return { parent: labelBesideFans([node], satellites, frame)[0]!, satellites };
}

function isClear({ parent, satellites }: ParentGroup, content: Content, frame: Frame): boolean {
  const label = labelBox(parent, frame);
  const fan = satellites.map((node) => boxAround(node, satelliteExtent(node, frame.labels[node.id] ?? "", frame.settings)));
  const boxes = [nodeBox(parent, frame), label, ...fan];
  return (
    boxes.every((box) => isOnScreen(box, content.centre, frame)) &&
    !boxes.some((box) => content.boxes.some((taken) => overlaps(box, taken))) &&
    !fan.some((box) => overlaps(box, label))
  );
}

function isOnScreen(box: Box, centre: Point, { viewport, settings }: Frame): boolean {
  return (
    centre.x + box.left >= settings.margin &&
    centre.x + box.right <= viewport.width - settings.margin &&
    centre.y + box.top >= settings.margin &&
    centre.y + box.bottom <= viewport.height - settings.margin - settings.hintRoom
  );
}

// ALONE
// The parent sits the ring gap above the panel, or halfway up the room there when that is less, with its label above it.
// When the label would pass the top margin, it goes to the right of the node instead.

function placeAlone(id: string, { centre }: Content, frame: Frame): PlacedNeighbour {
  const { panel, settings } = frame;
  const room = centre.y - panel.height / 2;
  const y = -(panel.height / 2 + Math.min(settings.ringGap, room / 2));
  const upright = { id, x: 0, y, angle: -Math.PI / 2, labelAngle: -Math.PI / 2, isParent: true };
  return centre.y + labelBox(upright, frame).top >= settings.margin ? upright : labelOnRight(upright, frame);
}

// The node steps aside by half the width of its label, so the two together are centred above the panel.
function labelOnRight(node: PlacedNeighbour, frame: Frame): PlacedNeighbour {
  const turned = { ...node, labelAngle: 0 };
  const label = labelBox(turned, frame);
  return { ...turned, x: node.x - (label.right - label.left) / 2 };
}

// BOXES

function nodeBox({ x, y }: Point, { settings }: Frame): Box {
  const reach = settings.nodeReach;
  return { left: x - reach, right: x + reach, top: y - reach, bottom: y + reach };
}

function labelBox(node: PlacedNeighbour, { labels, settings }: Frame): Box {
  return neighbourLabelBox(node, labels[node.id] ?? "", settings);
}
