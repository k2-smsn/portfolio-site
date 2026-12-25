import type { Taper } from "@/lib/network/cut-links";
import type { Point } from "@/lib/network/network-types";

// Small drawing helpers shared by the files that draw the mesh. Colours are red, green and blue parts as text.

export function strokeLine(context: CanvasRenderingContext2D, from: Point, to: Point, width: number, stroke: string): void {
  context.lineWidth = width;
  context.strokeStyle = stroke;
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();
}

// Draws tapers of the same colour. Each is filled on its own, because one fill for all of them would have to work
// through the whole screen they are spread over, which is much slower.
export function fillTapers(context: CanvasRenderingContext2D, tapers: Taper[], scale: number, fill: string): void {
  context.fillStyle = fill;
  for (const taper of tapers) fillTaper(context, taper, scale);
}

// How far a taper runs on past its end, in pixels. Without it a thin dark gap would show where the next piece of the
// same line begins.
const RUN_ON = 0.4;

// The four corners of a taper lie half its width to each side of its ends.
function fillTaper(context: CanvasRenderingContext2D, { from, to, fromWidth, toWidth }: Taper, scale: number): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const [alongX, alongY] = [(to.x - from.x) / length, (to.y - from.y) / length];
  const [endX, endY] = [to.x + alongX * RUN_ON, to.y + alongY * RUN_ON];
  const [fromHalf, toHalf] = [(fromWidth * scale) / 2, (toWidth * scale) / 2];
  context.beginPath();
  context.moveTo(from.x - alongY * fromHalf, from.y + alongX * fromHalf);
  context.lineTo(endX - alongY * toHalf, endY + alongX * toHalf);
  context.lineTo(endX + alongY * toHalf, endY - alongX * toHalf);
  context.lineTo(from.x + alongY * fromHalf, from.y - alongX * fromHalf);
  context.fill();
}

export function fillDot(context: CanvasRenderingContext2D, { x, y }: Point, radius: number, fill: string): void {
  context.fillStyle = fill;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
}

export function paint(colour: string, opacity: number): string {
  return `rgba(${colour}, ${opacity})`;
}
