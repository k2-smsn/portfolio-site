import { around, distanceBetween, distanceToLine } from "./network-math";
import type { Area, MeshNode, NetworkSettings, Point, Random } from "./network-types";

// Scatters nodes around the centre line, crowded beside it and with more and more room between them on the way out,
// until they end at about the spread. Random places are tried one after the other, and a place too near to another
// node is left empty, so there are no holes and no clumps. Each node is at a random depth, so near and far ones stand
// side by side.
export function scatterNodes(line: MeshNode[], area: Area, reach: number, settings: NetworkSettings, random: Random): MeshNode[] {
  const { lineRoom, nearRoom, farRoom, spread, spreadEdge, levels } = settings;
  const margin = farRoom * reach;
  const nodes = [...line];
  for (let tries = triesFor(area, margin, nearRoom * reach); tries > 0; tries--) {
    const at = { x: placeIn(area.width, margin, random), y: placeIn(area.height, margin, random) };
    const distance = distanceToPath(at, line) / reach;
    if (distance < lineRoom || distance > spread * (1 + around(spreadEdge, random))) continue;
    const outward = Math.min(1, distance / spread);
    const room = reach * (nearRoom + (farRoom - nearRoom) * outward);
    if (nodes.some((node) => distanceBetween(node, at) < room)) continue;
    nodes.push({ ...at, level: levelAt(outward, levels), depth: random() });
  }
  return nodes.slice(line.length);
}

// Enough tries to fill the screen: this many for each square of the smallest room.
const TRIES = 8;

function triesFor({ width, height }: Area, margin: number, room: number): number {
  return Math.ceil((TRIES * (width + 2 * margin) * (height + 2 * margin)) / room ** 2);
}

function placeIn(length: number, margin: number, random: Random): number {
  return random() * (length + 2 * margin) - margin;
}

function distanceToPath(at: Point, line: Point[]): number {
  return line.reduce((least, to, index) => (index === 0 ? least : Math.min(least, distanceToLine(at, line[index - 1]!, to))), Infinity);
}

// The level is 1 beside the centre line and rises to the last one at the far distance.
function levelAt(outward: number, levels: number): number {
  return Math.min(levels, 1 + Math.floor(outward * levels));
}
