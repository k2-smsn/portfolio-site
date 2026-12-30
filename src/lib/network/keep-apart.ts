import { bell, distanceBetween } from "./network-math";
import type { MeshNode, Point } from "./network-types";

// Nodes that come near each other on the screen make room for each other, so that two never look like one while one passes
// in front of the other. They swerve softly and come back to their way. The centre line keeps its place, so nodes swerve
// around it. `gap` is how near they must be for that, in pixels.
export function keepApart(nodes: MeshNode[], gap: number): MeshNode[] {
  return nodes.map((node) => (node.level === 0 ? node : { ...node, ...swerve(node, nodes, gap) }));
}

function swerve(node: MeshNode, nodes: MeshNode[], gap: number): Point {
  const place = { x: node.x, y: node.y };
  for (const other of nodes) {
    const distance = distanceBetween(node, other);
    if (distance >= gap || other === node) continue;
    // Two nodes of branches share the way that they move apart. A node of the line leaves all of it to the other.
    const push = (other.level === 0 ? SWERVE : SWERVE / 2) * bell(distance, gap);
    place.x += push * (node.x - other.x);
    place.y += push * (node.y - other.y);
  }
  return place;
}

// How many times their distance two nodes move apart when they are very near. More would make them pass each other in a
// hurry, which looks like a jerk.
const SWERVE = 1.2;
