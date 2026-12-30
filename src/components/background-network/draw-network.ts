import { cutLinks } from "@/lib/network/cut-links";
import type { LitNode } from "@/lib/network/find-lit";
import { lookAtDepth } from "@/lib/network/look-at-depth";
import type { Area, Mesh, MeshNode, NetworkStyle } from "@/lib/network/network-types";
import { fillDot, fillTapers, paint } from "./canvas-shapes";

// What one frame shows: the mesh with its nodes where they are now, how large to draw nodes and lines, and the nodes
// that the cursor lights.
export interface Scene {
  mesh: Mesh;
  scale: number;
  lit: LitNode[];
}

// Draws one frame from back to front: the lines, and then the points where they meet.
export function drawNetwork(context: CanvasRenderingContext2D, area: Area, scene: Scene, style: NetworkStyle): void {
  context.clearRect(0, 0, area.width, area.height);
  drawLinks(context, scene, style);
  drawNodes(context, scene, style);
  drawLitNodes(context, scene, style);
}

function drawLinks(context: CanvasRenderingContext2D, { mesh: { nodes, links }, scale }: Scene, style: NetworkStyle): void {
  for (const { opacity, tapers } of cutLinks(nodes, links, style.links, style)) {
    fillTapers(context, tapers, scale, paint(style.line, opacity));
  }
}

function drawNodes(context: CanvasRenderingContext2D, { mesh, scale }: Scene, style: NetworkStyle): void {
  for (const node of mesh.nodes) {
    const opacity = style.nodes[node.level]!.opacity * lookAtDepth(node.depth, style).light;
    fillDot(context, node, radiusOf(node, style) * scale, paint(style.point, Math.min(1, opacity)));
  }
}

// A node grows and brightens with its light. It grows by a share of its size, so far nodes stay small beside near ones.
function drawLitNodes(context: CanvasRenderingContext2D, { lit, scale }: Scene, style: NetworkStyle): void {
  for (const { node, light } of lit) {
    fillDot(context, node, radiusOf(node, style) * (1 + style.lit.growth * light) * scale, paint(style.point, style.lit.opacity * light));
  }
}

// A node is as large as its branch is thick there, so nodes get smaller on the way to a tip.
function radiusOf(node: MeshNode, style: NetworkStyle): number {
  return style.nodes[node.level]!.radius * lookAtDepth(node.depth, style).size * node.thickness;
}
