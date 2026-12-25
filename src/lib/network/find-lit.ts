import type { MeshNode } from "./network-types";

// A node that the cursor lights, and how brightly, from 0 to 1.
export interface LitNode {
  node: MeshNode;
  light: number;
}

// The nodes that are lit enough to see. `lights` holds the light of each node.
export function findLit(nodes: MeshNode[], lights: number[]): LitNode[] {
  return nodes.map((node, index) => ({ node, light: lights[index] ?? 0 })).filter(({ light }) => light > FAINTEST);
}

// A weaker light cannot be seen.
const FAINTEST = 0.01;
