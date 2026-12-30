import type { MeshLink, MeshNode } from "./network-types";
import { intoSpace, type Eye } from "./perspective";
import type { Thread } from "./pick-threads";
import { distanceInSpace } from "./space-math";

// The threads that show at a moment. A thread is there while its two nodes are near each other in space. It fades over the
// last half of the way to `length`, so threads come and go gently as the branches turn past each other. Each looks like
// the lines of the branch that is further from the centre line.
export function showThreads(threads: Thread[], nodes: MeshNode[], eye: Eye, length: number): MeshLink[] {
  const places = nodes.map((node) => intoSpace(node, eye));
  return threads.flatMap(({ from, to }) => {
    const strength = strengthAt(distanceInSpace(places[from]!, places[to]!), length);
    return strength > FAINTEST ? [{ from, to, level: Math.max(nodes[from]!.level, nodes[to]!.level), strength }] : [];
  });
}

// A weaker thread cannot be seen.
const FAINTEST = 0.02;

// 1 up to half the length, and from there down to 0 without a corner at either end.
function strengthAt(distance: number, length: number): number {
  const left = Math.max(0, Math.min(1, 2 * (1 - distance / length)));
  return left * left * (3 - 2 * left);
}
