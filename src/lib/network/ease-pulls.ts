import { easedShare, pointBetween } from "./network-math";
import type { Point } from "./network-types";

// How far each node leans at a moment, following the pull on it a little later. The pull alone starts at its full speed as
// soon as the cursor moves. Following it makes the lean gather speed first, so it starts as softly as it ends.
export function easePulls(leans: Point[], pulls: Point[], seconds: number, leanTime: number): Point[] {
  const share = easedShare(seconds, leanTime);
  return pulls.map((pull, index) => pointBetween(leans[index] ?? IN_PLACE, pull, share));
}

const IN_PLACE: Point = { x: 0, y: 0 };
