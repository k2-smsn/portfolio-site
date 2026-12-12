import type { Point } from "./network-types";

export function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

// How strongly two points at this distance are joined: 1 when they touch, falling to 0 at the reach and beyond.
export function closeness(distance: number, reach: number): number {
  return Math.max(0, 1 - distance / reach);
}
