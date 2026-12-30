import type { Branch } from "./grow-branches";
import { bell, distanceBetween, easedShare } from "./network-math";
import type { Area, NetworkSettings, Point } from "./network-types";
import { reachOn } from "./on-screen";
import { eyeOn, intoSpace, ontoScreen, type Eye } from "./perspective";
import { angleBetween, shareBeside, turnAround } from "./space-math";

// How far a branch has turned around the centre line where it leaves it, in radians, and how fast it turns there, in
// radians a second. `tipAngle` is how far a node one reach out has turned, which comes after the rest.
export interface Turn {
  angle: number;
  speed: number;
  tipAngle: number;
}

// How the branches have turned a moment after they were as in `turns`. Left alone, each roams around the line at a steady
// speed, the other way than the one before it. Those near the cursor turn until they face it instead, and roam on
// when it is gone. They only ever turn, so none is stretched. `area` is the screen that they were grown for, and
// `pace` is how fast they roam, where 1 is as usual.
export function turnBranches(turns: Turn[], branches: Branch[], cursor: Point | null, area: Area, seconds: number, pace: number, settings: NetworkSettings): Turn[] {
  const [eye, reach] = [eyeOn(area, settings), reachOn(area, settings)];
  return branches.map((branch, index) => {
    const roaming = directionOf(index) * pace * settings.turnSpeed * FULL_TURN;
    const turn = turns[index] ?? { angle: 0, speed: roaming, tipAngle: 0 };
    const { hold, speed } = cursor ? drawOf(cursor, branch, turn.angle, eye, reach, settings) : NO_DRAW;
    return moveOn(turn, roaming * (1 - hold) + speed * hold, seconds, settings);
  });
}

const FULL_TURN = 2 * Math.PI;

// Which way round a branch roams: 1 for every other branch along the line, and -1 for those between them.
function directionOf(index: number): number {
  return index % 2 === 0 ? 1 : -1;
}

// The speed at which the cursor would turn a branch, and how much that counts against roaming, from 0 to 1.
interface Draw {
  speed: number;
  hold: number;
}

const NO_DRAW: Draw = { speed: 0, hold: 0 };

// The cursor counts as being as far from the viewer as the place where the branch leaves the line. Its hold fades out
// towards `faceDistance`. It also fades where the cursor is straight ahead or behind along the line, because then no side
// of the line is nearer to it than another.
function drawOf(cursor: Point, { foot, heading, middle }: Branch, angle: number, eye: Eye, reach: number, settings: NetworkSettings): Draw {
  const seenFoot = ontoScreen(foot, eye);
  const goal = intoSpace({ ...cursor, depth: seenFoot.depth }, eye);
  const left = angleBetween(turnAround(middle, foot, heading, angle), goal, foot, heading);
  const nearness = bell(distanceBetween(seenFoot, cursor), settings.faceDistance * reach);
  return { speed: speedFor(left, settings), hold: nearness * shareBeside(goal, foot, heading) };
}

// A branch turns at `faceSpeed` at most and slows down over the last part of the way.
function speedFor(left: number, { faceSpeed, faceTime }: NetworkSettings): number {
  const limit = faceSpeed * FULL_TURN;
  return Math.max(-limit, Math.min(limit, left / faceTime));
}

// Brings a branch closer to a speed and turns it, and its tip follows. A quarter of the time in which it slows down is the
// longest that its speed can lag behind without carrying it past the cursor and back.
function moveOn(turn: Turn, wanted: number, seconds: number, { faceTime, tipTime }: NetworkSettings): Turn {
  const step = Math.min(seconds, LONGEST_STEP);
  const speed = follow(turn.speed, wanted, step, faceTime / 4);
  const angle = turn.angle + speed * step;
  return { angle, speed, tipAngle: follow(turn.tipAngle, angle, step, tipTime) };
}

// Brings a number closer to its goal.
function follow(from: number, goal: number, seconds: number, time: number): number {
  return from + (goal - from) * easedShare(seconds, time);
}

// The most time that one frame moves the branches on, in seconds. After a pause they go on from where they were.
const LONGEST_STEP = 0.1;
