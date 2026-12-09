import type { Area, Glow, GlowStyle, LineStyle, Link, NetworkLinks, NetworkNode, NetworkStyle } from "@/lib/network/network-types";

// Draws one frame. Lines go first so the nodes sit on top of them, and the glowing nodes go last, over their faint
// selves, so their halo is not covered by a neighbour.
export function drawNetwork(context: CanvasRenderingContext2D, area: Area, nodes: NetworkNode[], links: NetworkLinks, glows: Glow[], style: NetworkStyle): void {
  clearCanvas(context, area);
  drawLinks(context, links.between, style.colour, style.link);
  drawLinks(context, links.toCursor, style.colour, style.cursorLink);
  drawNodes(context, nodes, style);
  drawGlows(context, glows, style);
}

function clearCanvas(context: CanvasRenderingContext2D, area: Area): void {
  context.clearRect(0, 0, area.width, area.height);
}

// Each line has its own opacity, so each is stroked on its own.
function drawLinks(context: CanvasRenderingContext2D, links: Link[], colour: string, line: LineStyle): void {
  context.lineWidth = line.width;
  for (const link of links) {
    context.strokeStyle = `rgba(${colour}, ${link.strength * line.opacity})`;
    context.beginPath();
    context.moveTo(link.from.x, link.from.y);
    context.lineTo(link.to.x, link.to.y);
    context.stroke();
  }
}

// All nodes share one colour, so they are filled as a single path in one call.
function drawNodes(context: CanvasRenderingContext2D, nodes: NetworkNode[], style: NetworkStyle): void {
  context.fillStyle = `rgba(${style.colour}, ${style.nodeOpacity})`;
  context.beginPath();
  for (const node of nodes) {
    context.moveTo(node.x + style.nodeRadius, node.y);
    context.arc(node.x, node.y, style.nodeRadius, 0, 2 * Math.PI);
  }
  context.fill();
}

// Each glowing node has its own brightness and halo, so each is filled on its own. Only the few nodes near the
// cursor glow, so this stays cheap. The halo is reset afterwards, so the next frame's lines draw without it.
function drawGlows(context: CanvasRenderingContext2D, glows: Glow[], style: NetworkStyle): void {
  context.shadowColor = `rgb(${style.colour})`;
  for (const glow of glows) {
    context.fillStyle = `rgba(${style.colour}, ${glowOpacity(glow.strength, style.nodeOpacity, style.glow)})`;
    context.shadowBlur = glow.strength * style.glow.blur;
    context.beginPath();
    context.arc(glow.at.x, glow.at.y, glowRadius(glow.strength, style.nodeRadius, style.glow), 0, 2 * Math.PI);
    context.fill();
  }
  context.shadowBlur = 0;
}

// Rises from the faint opacity of a resting node to the full glow as the cursor comes closer.
function glowOpacity(strength: number, restingOpacity: number, glow: GlowStyle): number {
  return restingOpacity + strength * (glow.opacity - restingOpacity);
}

// Grows from the size of a resting node to the full glow radius as the cursor comes closer.
function glowRadius(strength: number, restingRadius: number, glow: GlowStyle): number {
  return restingRadius + strength * (glow.radius - restingRadius);
}
