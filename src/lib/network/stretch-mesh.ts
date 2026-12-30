import type { Area, MeshNode, Point } from "./network-types";

// The nodes of a mesh moved from the screen it was built for to the one it is shown on.
export function stretchMesh(nodes: MeshNode[], from: Area, to: Area): MeshNode[] {
  return nodes.map((node) => ({ ...node, ...stretchPoint(node, from, to) }));
}

// A point on one screen moved to the same share of the width and the height of another.
export function stretchPoint({ x, y }: Point, from: Area, to: Area): Point {
  return { x: x * shareOf(to.width, from.width), y: y * shareOf(to.height, from.height) };
}

// A canvas that had no size has nothing to stretch.
function shareOf(to: number, from: number): number {
  return from === 0 ? 1 : to / from;
}
