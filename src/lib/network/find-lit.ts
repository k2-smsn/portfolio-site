import { closeness, distanceBetween } from "./network-math";
import type { MeshNode, Point } from "./network-types";

// A node that the cursor lights. `light` is how brightly and `link` is how strong its line to the cursor is, both from
// 0 to 1.
export interface LitNode {
  node: MeshNode;
  light: number;
  link: number;
}

// The nodes that are lit enough to see. `lights` holds the light of each node, and `cursor` is where the cursor is or
// was last, or null when there has been none.
export function findLit(nodes: MeshNode[], lights: number[], cursor: Point | null, reach: number): LitNode[] {
  if (!cursor) return [];
  return nodes
    .map((node, index) => ({ node, light: lights[index] ?? 0 }))
    .filter(({ light }) => light > FAINTEST)
    .map(({ node, light }) => ({ node, light, link: light * holdOf(distanceBetween(node, cursor), reach) }));
}

// A weaker light cannot be seen.
const FAINTEST = 0.01;

// A line holds fully within the reach and fades out over half that distance again. A node stays lit for a moment after
// the cursor has left it, and without this long lines would trail behind a fast cursor.
function holdOf(distance: number, reach: number): number {
  return closeness(Math.max(0, distance - reach), reach / 2);
}
