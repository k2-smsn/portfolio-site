import type { NetworkSettings } from "../../src/lib/network/network-types";

// Round numbers, so expected values in the tests can be worked out by hand.
export const testSettings: NetworkSettings = {
  nodesPerMegapixel: 50,
  minNodes: 10,
  maxNodes: 100,
  minSpeed: 10,
  maxSpeed: 20,
  settleRate: 1,
  linkDistance: 100,
  cursorDistance: 100,
  floatDistance: 10,
  driftFloatDistance: 5,
  floatSpeed: 1,
  clearBandShare: 0,
  minSideWidth: 100,
  edgeInset: 0,
  bandPush: 10,
  glowReach: 50,
};

// The same settings with a clear band over the middle half of the screen, for the tests of the band.
export const bandSettings: NetworkSettings = { ...testSettings, clearBandShare: 0.5 };

// The same settings with a 20 pixel inset from the screen edges, for the tests of the edges.
export const edgeSettings: NetworkSettings = { ...testSettings, edgeInset: 20 };

// Always answers one half, so every random node lands in the middle of the area.
export const half = () => 0.5;
