import { crossesBand } from "./clear-band";
import { closeness, distanceBetween } from "./network-math";
import type { Band, Link, NetworkLinks, NetworkSettings, Point } from "./network-types";

// Finds the lines to draw this frame: between nodes close to each other, and from nodes near the cursor to it.
// Two nodes on opposite sides of the clear band are never joined, so no line runs across the middle of the screen,
// even on a phone where the sides are closer together than the link distance.
export function findLinks(nodes: Point[], cursor: Point | null, band: Band, settings: NetworkSettings): NetworkLinks {
  return {
    between: linksBetweenNodes(nodes, band, settings.linkDistance),
    toCursor: linksToCursor(nodes, cursor, settings.cursorDistance),
  };
}

// Every pair is checked once. With at most a few hundred nodes this is cheap enough for every frame, so no
// spatial index is needed.
function linksBetweenNodes(nodes: Point[], band: Band, reach: number): Link[] {
  const links: Link[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const from = nodes[i]!;
      const to = nodes[j]!;
      if (crossesBand(from, to, band)) continue;
      const strength = closeness(distanceBetween(from, to), reach);
      if (strength > 0) links.push({ from, to, strength });
    }
  }
  return links;
}

function linksToCursor(nodes: Point[], cursor: Point | null, reach: number): Link[] {
  if (!cursor) return [];
  return nodes
    .map((node) => ({ from: node, to: cursor, strength: closeness(distanceBetween(node, cursor), reach) }))
    .filter((link) => link.strength > 0);
}
