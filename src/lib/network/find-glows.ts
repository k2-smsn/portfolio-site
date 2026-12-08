import { closeness, distanceBetween } from "./network-math";
import type { Glow, Point } from "./network-types";

// The nodes near the cursor that glow this frame, each with how strongly. Nothing glows when there is no cursor.
export function findGlows(nodes: Point[], cursor: Point | null, reach: number): Glow[] {
  if (!cursor) return [];
  return nodes
    .map((node) => ({ at: node, strength: closeness(distanceBetween(node, cursor), reach) }))
    .filter((glow) => glow.strength > 0);
}
