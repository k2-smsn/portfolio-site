import { cutLinks } from "@/lib/network/cut-links";
import type { LitNode } from "@/lib/network/find-lit";
import { lookAtDepth } from "@/lib/network/look-at-depth";
import type { Area, Mesh, NetworkStyle, Point } from "@/lib/network/network-types";
import { fillDot, fillTapers, paint, strokeLine } from "./canvas-shapes";

// What one frame shows: the mesh with its nodes where they are now, how large to draw nodes and lines, where the
// cursor is or was last, and the nodes it lights.
export interface Scene {
  mesh: Mesh;
  scale: number;
  cursor: Point | null;
  lit: LitNode[];
}

// Draws one frame from back to front: the lines, and then the points where they meet.
export function drawNetwork(context: CanvasRenderingContext2D, area: Area, scene: Scene, style: NetworkStyle): void {
  context.clearRect(0, 0, area.width, area.height);
  drawLinks(context, scene, style);
  drawCursorLines(context, scene, style);
  drawNodes(context, scene, style);
  drawLitNodes(context, scene, style);
}

function drawLinks(context: CanvasRenderingContext2D, { mesh: { nodes, links }, scale }: Scene, style: NetworkStyle): void {
  for (const { opacity, tapers } of cutLinks(nodes, links, style.links, style)) {
    fillTapers(context, tapers, scale, paint(style.line, opacity));
  }
}

function drawCursorLines(context: CanvasRenderingContext2D, { cursor, lit, scale }: Scene, { line, cursorLink }: NetworkStyle): void {
  if (!cursor) return;
  for (const { node, link } of lit) {
    strokeLine(context, node, cursor, cursorLink.width * scale, paint(line, cursorLink.opacity * link));
  }
}

function drawNodes(context: CanvasRenderingContext2D, { mesh, scale }: Scene, style: NetworkStyle): void {
  for (const node of mesh.nodes) {
    const { radius, opacity } = style.nodes[node.level]!;
    const { size, light } = lookAtDepth(node.depth, style);
    fillDot(context, node, radius * size * scale, paint(style.point, Math.min(1, opacity * light)));
  }
}

// A node grows and brightens with its light.
function drawLitNodes(context: CanvasRenderingContext2D, { lit, scale }: Scene, style: NetworkStyle): void {
  for (const { node, light } of lit) {
    const radius = style.nodes[node.level]!.radius * lookAtDepth(node.depth, style).size;
    fillDot(context, node, (radius + style.lit.growth * light) * scale, paint(style.point, style.lit.opacity * light));
  }
}
