import type { Area, LineStyle, Link, NetworkLinks, NetworkNode, NetworkStyle } from "@/lib/network/network-types";

// Draws one frame. Lines go first so the nodes sit on top of them.
export function drawNetwork(context: CanvasRenderingContext2D, area: Area, nodes: NetworkNode[], links: NetworkLinks, style: NetworkStyle): void {
  clearCanvas(context, area);
  drawLinks(context, links.between, style.colour, style.link);
  drawLinks(context, links.toCursor, style.colour, style.cursorLink);
  drawNodes(context, nodes, style);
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
