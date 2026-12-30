import { closeness, distanceBetween, easedShare } from "./network-math";
import type { Point } from "./network-types";

// How brightly the cursor lights each node, from 0 to 1, a moment after it was as in `lights`. A light does not jump
// to its goal but gets there slowly, and goes out as slowly. `lightTime` is the seconds it takes for about two thirds
// of the way. The step follows the time that has passed, so lights are as slow on every screen. All go out when there
// is no cursor.
export function easeLights(lights: number[], nodes: Point[], cursor: Point | null, reach: number, seconds: number, lightTime: number): number[] {
  const share = easedShare(seconds, lightTime);
  return nodes.map((node, index) => approach(lights[index] ?? 0, goalOf(node, cursor, reach), share));
}

// A node is lit fully when the cursor is on it and not at all from the reach on.
function goalOf(node: Point, cursor: Point | null, reach: number): number {
  return cursor ? closeness(distanceBetween(node, cursor), reach) : 0;
}

function approach(light: number, goal: number, share: number): number {
  return light + (goal - light) * share;
}
