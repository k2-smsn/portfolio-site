import type { MeshNode, NetworkSettings } from "../../src/lib/network/network-types";

// Round numbers, so expected values in the tests can be worked out by hand. The reach is 100 on a screen of 200 by 1000.
export const testSettings: NetworkSettings = {
  centreLine: [0, 0.05, 0.1, 0.15, 0.2].map((y) => ({ x: 0.5, y: 5 * y, depth: 0.5 })),
  reachShare: 0.5,
  leastReach: 50,
  fullReach: 200,
  lineRoom: 0.1,
  nearRoom: 0.2,
  farRoom: 0.4,
  spread: 1,
  spreadEdge: 0,
  levels: 2,
  dropChance: 0.2,
  rebuildShare: 0.2,
  sway: 0.2,
  farSway: 0.5,
  bendLength: 1,
  swaySpeed: 0.5,
  calmShare: 0.5,
  cursorDistance: 1,
  lightTime: 0.5,
};

export const nodeAt = (x: number, y: number, depth = 1): MeshNode => ({ x, y, level: 0, depth });
