import type { BuiltMesh } from "./fit-mesh";
import type { Area, MeshNode } from "./network-types";

// The nodes of a mesh moved from the screen it was built for to the one it is shown on.
export function stretchMesh({ mesh, area: from }: BuiltMesh, to: Area): MeshNode[] {
  const across = shareOf(to.width, from.width);
  const down = shareOf(to.height, from.height);
  return mesh.nodes.map((node) => ({ ...node, x: node.x * across, y: node.y * down }));
}

// A canvas that had no size has nothing to stretch.
function shareOf(to: number, from: number): number {
  return from === 0 ? 1 : to / from;
}
