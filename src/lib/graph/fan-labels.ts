import type { GraphSettings } from "./graph-settings";
import type { PlacedNeighbour, PlacedSatellite, Size } from "./graph-types";
import { boxAround, neighbourLabelBox, overlaps, satelliteExtent, type Box } from "./node-extent";

// FAN LABELS
// A ring node with satellites has its far side taken by its fan, so its label goes beside the fan instead. The places
// are tried in turn, and the first whose label is clear of the panel and of the node's own satellites and their
// labels is taken. When none is clear the label takes the quarter turn away from the panel.

type Surroundings = { panel: Size; settings: GraphSettings; labels: Record<string, string> };

export function labelBesideFans(ring: PlacedNeighbour[], satellites: PlacedSatellite[], around: Surroundings): PlacedNeighbour[] {
  return ring.map((node) => {
    const fan = satellites.filter((satellite) => satellite.ownerId === node.id);
    return fan.length > 0 ? placeBesideFan(node, fan, around) : node;
  });
}

function placeBesideFan(node: PlacedNeighbour, fan: PlacedSatellite[], around: Surroundings): PlacedNeighbour {
  const away = { ...node, labelAngle: quarterTurnAway(node.angle) };
  const options = [...facingMiddle(node, around), away, ...otherSides(node, away.labelAngle)];
  const taken = [panelBox(around.panel), ...fan.map((satellite) => satelliteBox(satellite, around))];
  return options.find((option) => isClear(option, taken, around)) ?? away;
}

// PLACES

// A node above the middle of the panel can put its label on its side that faces the middle of the screen, the one
// place clear of its fan, which points outward. When the label would reach down past the panel's top edge it is
// raised to clear it, by no more than its own height, so it still sits beside the node.
function facingMiddle(node: PlacedNeighbour, { panel, settings, labels }: Surroundings): PlacedNeighbour[] {
  if (Math.sin(node.angle) >= 0) return [];
  const facing = { ...node, labelAngle: Math.cos(node.angle) < 0 ? 0 : Math.PI };
  const box = neighbourLabelBox(facing, labels[node.id] ?? "", settings);
  const lift = box.bottom - (-panel.height / 2 - settings.labelClearance);
  if (lift <= 0) return [facing];
  return lift <= box.bottom - box.top ? [{ ...facing, labelLift: lift }] : [];
}

// The label turns a quarter round from the node's direction, the way that points away from the panel.
function quarterTurnAway(angle: number): number {
  const turned = angle - Math.PI / 2;
  return Math.sin(turned) * Math.sin(angle) < 0 ? angle + Math.PI / 2 : turned;
}

// The quarter turn the other way, then straight right and straight left.
function otherSides(node: PlacedNeighbour, away: number): PlacedNeighbour[] {
  return [away + Math.PI, 0, Math.PI].map((labelAngle) => ({ ...node, labelAngle }));
}

// CLEARANCE

function isClear(option: PlacedNeighbour, taken: Box[], { settings, labels }: Surroundings): boolean {
  const label = neighbourLabelBox(option, labels[option.id] ?? "", settings);
  return !taken.some((box) => overlaps(label, box));
}

function panelBox(panel: Size): Box {
  return { left: -panel.width / 2, right: panel.width / 2, top: -panel.height / 2, bottom: panel.height / 2 };
}

function satelliteBox(satellite: PlacedSatellite, { settings, labels }: Surroundings): Box {
  return boxAround(satellite, satelliteExtent(satellite, labels[satellite.id] ?? "", settings));
}
