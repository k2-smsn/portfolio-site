import type { Area, NetworkSettings, Point } from "./network-types";

// The point at a share of the width and the height of the screen.
export function onScreen(share: Point, area: Area): Point {
  return { x: share.x * area.width, y: share.y * area.height };
}

// The length that all others in the mesh are shares of, in pixels.
export function reachOn(area: Area, { reachShare, leastReach }: NetworkSettings): number {
  return Math.max(leastReach, reachShare * Math.min(area.width, area.height));
}

// How large nodes and lines are drawn, where 1 is full size. A small mesh has smaller ones, so they do not crowd it.
export function scaleOn(area: Area, settings: NetworkSettings): number {
  return Math.min(1, reachOn(area, settings) / settings.fullReach);
}
