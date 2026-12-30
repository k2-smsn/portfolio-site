import { lookAtDepth } from "./look-at-depth";
import { pointBetween } from "./network-math";
import type { Area, DepthRange, NetworkSettings, Point, SpacePoint } from "./network-types";
import { onScreen, reachOn } from "./on-screen";

// How the viewer sees space on the screen. They look at the middle of it from `distance` pixels away from where things
// have their usual size.
export interface Eye {
  middle: Point;
  distance: number;
  depth: DepthRange;
}

// A place on the screen and how near to the viewer it is, from 0 to 1.
export interface SeenPoint extends Point {
  depth: number;
}

export function eyeOn(area: Area, settings: NetworkSettings): Eye {
  return { middle: onScreen({ x: 0.5, y: 0.5 }, area), distance: settings.eyeDistance * reachOn(area, settings), depth: settings.depth };
}

// Where something in space is seen. The nearer it is, the larger it looks, so it also moves away from the middle of the
// screen. Things outside the range of depths are shown at its end.
export function ontoScreen(point: SpacePoint, { middle, distance, depth: range }: Eye): SeenPoint {
  const [farthest, nearest] = [1 / range.far.size, 1 / range.near.size];
  const away = Math.min(farthest, Math.max(nearest, 1 - point.z / distance));
  return { ...pointBetween(middle, point, 1 / away), depth: (farthest - away) / (farthest - nearest) };
}

// The place in space that is seen at a point of the screen and at a depth.
export function intoSpace(seen: SeenPoint, { middle, distance, depth }: Eye): SpacePoint {
  const away = 1 / lookAtDepth(seen.depth, { depth }).size;
  return { ...pointBetween(middle, seen, away), z: (1 - away) * distance };
}
