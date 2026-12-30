import type { Point } from "./network-types";

export function distanceBetween(a: Point, b: Point): number {
  // This runs for every node on every frame, and `Math.hypot` is slower.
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

// The same without a corner at either end, so that what follows a moving cursor starts and stops softly.
export function bell(distance: number, reach: number): number {
  return (1 - Math.min(1, distance / reach) ** 2) ** 2;
}

// The share of the way that something goes in this many seconds when it slows down towards its goal. `time` is the seconds
// for about two thirds of the way. It gets as far in one long step as in many short ones.
export function easedShare(seconds: number, time: number): number {
  return 1 - Math.exp(-seconds / time);
}

// The point a share of the way from one point to another.
export function pointBetween(a: Point, b: Point, share: number): Point {
  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
}

// A number around 0 that is at most this far from it.
export function around(range: number, random: () => number): number {
  return (random() * 2 - 1) * range;
}
