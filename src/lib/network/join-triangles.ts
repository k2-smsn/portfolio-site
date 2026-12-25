import { distanceBetween, doCross } from "./network-math";
import type { MeshLink, MeshNode, NetworkSettings, Random, Triangle } from "./network-types";

type Edge = [from: number, to: number];

// The lines of the mesh: all steps of the centre line, and the edges of the triangles around it. The first nodes in
// the list, as many as `lineLength`, are those of the centre line. On a screen of an unusual shape its turns can lie
// so close together that a step is no edge of a triangle, so the steps do not depend on the triangles, and edges that
// cross one are left out.
export function joinTriangles(
  nodes: MeshNode[],
  triangles: Triangle[],
  lineLength: number,
  reach: number,
  settings: NetworkSettings,
  random: Random,
): MeshLink[] {
  const steps = Array.from({ length: lineLength - 1 }, (_, from): Edge => [from, from + 1]);
  const around = edgesOf(triangles).filter((edge) => !isStep(edge, lineLength) && !steps.some((step) => doEdgesCross(step, edge, nodes)));
  return [...steps.map(([from, to]) => ({ from, to, level: 0 })), ...thinOut(around, nodes, reach, settings, random)];
}

function isStep([from, to]: Edge, lineLength: number): boolean {
  return to === from + 1 && to < lineLength;
}

function doEdgesCross([a, b]: Edge, [c, d]: Edge, nodes: MeshNode[]): boolean {
  return doCross(nodes[a]!, nodes[b]!, nodes[c]!, nodes[d]!);
}

// Leaves some edges out by chance, and those that bridge the open space beside the mesh, which are longer than any
// other.
function thinOut(edges: Edge[], nodes: MeshNode[], reach: number, { farRoom, dropChance }: NetworkSettings, random: Random): MeshLink[] {
  return edges.flatMap(([from, to]) => {
    const isLong = distanceBetween(nodes[from]!, nodes[to]!) > LONGEST * farRoom * reach;
    if (isLong || random() < dropChance) return [];
    return [{ from, to, level: Math.max(1, nodes[from]!.level, nodes[to]!.level) }];
  });
}

// How many times the room between far nodes a line may be long.
const LONGEST = 2;

// Every edge once, with the lower number first.
function edgesOf(triangles: Triangle[]): Edge[] {
  const edges = new Map<string, Edge>();
  for (const [a, b, c] of triangles) {
    for (const [one, other] of [[a, b], [b, c], [c, a]] as const) {
      const edge: Edge = [Math.min(one, other), Math.max(one, other)];
      edges.set(edge.join(" "), edge);
    }
  }
  return [...edges.values()];
}
