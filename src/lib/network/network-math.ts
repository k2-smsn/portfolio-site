import type { Point } from "./network-types";

export function distanceBetween(a: Point, b: Point): number {
  // This runs hundreds of thousands of times for one mesh, and `Math.hypot` is slower.
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
}

// The direction from one point to another, in radians.
export function directionTo(from: Point, to: Point): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

// The point that lies this far from another in a direction, in radians.
export function pointFrom({ x, y }: Point, direction: number, distance: number): Point {
  return { x: x + Math.cos(direction) * distance, y: y + Math.sin(direction) * distance };
}

// How far a point is down a straight way from its start, and how far beside it, below 0 on one side.
export function placeBeside(point: Point, start: Point, direction: number): { along: number; aside: number } {
  const distance = distanceBetween(start, point);
  const angle = directionTo(start, point) - direction;
  return { along: distance * Math.cos(angle), aside: distance * Math.sin(angle) };
}

// How near two points at this distance are: 1 when they touch, falling to 0 at the reach and beyond.
export function closeness(distance: number, reach: number): number {
  return Math.max(0, 1 - distance / reach);
}

// The shortest distance from a point to any part of the line between two others.
export function distanceToLine(point: Point, a: Point, b: Point): number {
  const [across, down] = [b.x - a.x, b.y - a.y];
  const share = ((point.x - a.x) * across + (point.y - a.y) * down) / (across ** 2 + down ** 2 || 1);
  return distanceBetween(point, pointBetween(a, b, Math.min(Math.max(share, 0), 1)));
}

// The point a share of the way from one point to another.
export function pointBetween(a: Point, b: Point, share: number): Point {
  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
}

// Whether the line from a to b crosses the one from c to d. Lines that only share an end do not cross.
export function doCross(a: Point, b: Point, c: Point, d: Point): boolean {
  return sideOf(a, b, c) * sideOf(a, b, d) < 0 && sideOf(c, d, a) * sideOf(c, d, b) < 0;
}

// Above 0 when a point lies on one side of the line through a and b, and below 0 on the other side.
function sideOf(a: Point, b: Point, point: Point): number {
  return (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
}

// A number around 0 that is at most this far from it.
export function around(range: number, random: () => number): number {
  return (random() * 2 - 1) * range;
}
