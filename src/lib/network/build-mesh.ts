import { joinTriangles } from "./join-triangles";
import type { Area, Mesh, MeshNode, NetworkSettings, Random } from "./network-types";
import { onScreen, reachOn } from "./on-screen";
import { scatterNodes } from "./scatter-nodes";
import { triangulate } from "./triangulate";

// Builds a mesh for a screen: first the centre line, which is always the same, then the nodes scattered around it, and
// last the lines that join them all into triangles.
export function buildMesh(area: Area, settings: NetworkSettings, random: Random): Mesh {
  const reach = reachOn(area, settings);
  const line = placeLine(area, settings);
  const nodes = [...line, ...scatterNodes(line, area, reach, settings, random)];
  return { nodes, links: joinTriangles(nodes, triangulate(nodes), line.length, reach, settings, random) };
}

function placeLine(area: Area, { centreLine }: NetworkSettings): MeshNode[] {
  return centreLine.map((turn) => ({ ...onScreen(turn, area), depth: turn.depth, level: 0 }));
}
