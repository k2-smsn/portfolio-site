import { closeness, distanceBetween } from "@/lib/network/network-math";
import type { Point } from "./graph-types";

// The point closest to the cursor within reach, with how strongly the cursor line is drawn to it, or null when
// every point is out of reach.
export function nearestPoint(points: Point[], cursor: Point, reach: number): { point: Point; strength: number } | null {
  const nearest = closestOf(points, cursor);
  if (!nearest) return null;
  const strength = closeness(distanceBetween(nearest, cursor), reach);
  return strength > 0 ? { point: nearest, strength } : null;
}

function closestOf(points: Point[], cursor: Point): Point | null {
  let best: Point | null = null;
  let bestDistance = Infinity;
  for (const point of points) {
    const distance = distanceBetween(point, cursor);
    if (distance < bestDistance) [best, bestDistance] = [point, distance];
  }
  return best;
}
