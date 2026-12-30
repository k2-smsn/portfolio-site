import type { MeshNode, NetworkSettings } from "../../src/lib/network/network-types";
import type { Turn } from "../../src/lib/network/turn-branches";

// Round numbers, so expected values in the tests can be worked out by hand. The reach is 100 on a screen of 200 by 1000.
export const testSettings: NetworkSettings = {
  centreLine: [0, 0.05, 0.1, 0.15, 0.2].map((y) => ({ x: 0.5, y: 5 * y, depth: 0.5 })),
  reachShare: 0.5,
  leastReach: 50,
  fullReach: 200,
  depth: { far: { size: 0.5, light: 0.5 }, near: { size: 4, light: 1.5 } },
  eyeDistance: 2,
  lineTaper: { start: 1, end: 1 },
  branchTaper: 0.5,
  branchLength: 0.5,
  forkLength: 0.5,
  lengthEdge: 0,
  branchJoints: [2, 1],
  forkChance: 1,
  lean: 1,
  leanEdge: 0,
  crook: 0,
  evenness: 0,
  nodeRoom: 0.2,
  nodeGap: 0.1,
  threadLength: 0.5,
  threadsPerNode: 2,
  rebuildShare: 0.2,
  turnSpeed: 0.1,
  tipTime: 0.5,
  sway: 0.2,
  lineSway: 0.05,
  farSway: 0.5,
  bendLength: 1,
  swaySpeed: 0.5,
  calmShare: 0.5,
  cursorDistance: 1,
  lightTime: 0.5,
  faceDistance: 2,
  faceSpeed: 0.25,
  faceTime: 0.5,
  pullDistance: 1,
  pullLength: 0.5,
  pullGrip: 1,
  pullHold: 0.1,
  lineHold: 1,
  linePull: 0.2,
  pullTime: 0.2,
  leanTime: 0.2,
};

// A node on a branch, as far out as the reach.
export const nodeAt = (x: number, y: number, depth = 1): MeshNode => ({ x, y, level: 1, depth, thickness: 1, out: 100 });

// A branch that has turned by an angle all the way out to its tip.
export const turnedTo = (angle: number): Turn => ({ angle, speed: 0, tipAngle: angle });

export const lineNodeAt = (x: number, y: number): MeshNode => ({ ...nodeAt(x, y), level: 0, out: 0 });
