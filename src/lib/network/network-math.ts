import type { Point } from "./network-types";

// Nodes wrap around this far outside the edges, so a node and its lines leave the screen before they reappear.
const WRAP_MARGIN = 20;

export function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

// How strongly two points at this distance are joined: 1 when they touch, falling to 0 at the reach and beyond.
export function closeness(distance: number, reach: number): number {
  return Math.max(0, 1 - distance / reach);
}

// Brings a coordinate back inside 0 to size, plus the margin on both sides, however far outside it was.
export function wrapCoordinate(value: number, size: number): number {
  const span = size + 2 * WRAP_MARGIN;
  return ((((value + WRAP_MARGIN) % span) + span) % span) - WRAP_MARGIN;
}
