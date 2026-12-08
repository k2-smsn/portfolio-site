import type { NetworkSettings, NetworkStyle } from "./network-types";

// HOW THE NETWORK BEHAVES
// The node count follows the screen area, so a phone gets a light web and a wide screen a full one. Speeds are in
// CSS pixels per second. A node pushed by the cursor may go up to `maxDragSpeed`, then eases back under `maxSpeed`
// at `settleRate`. `cursorFollow` is how much of the cursor's own movement a node right under it picks up each second.
// With reduced motion the nodes float in place instead: up to `floatDistance` pixels from their spot, at
// `floatSpeed` radians a second, which is one loop about every 14 seconds.
// The nodes keep to the left and right sides. A clear band of `clearBandShare` of the screen width runs down the
// middle for the project graph, always leaving each side at least `minSideWidth`. A node that drifts into the band
// is pushed back out by `bandPush` pixels a second, every second. The node count follows the area of the sides only.
export const networkSettings: NetworkSettings = {
  nodesPerMegapixel: 50,
  minNodes: 20,
  maxNodes: 100,
  minSpeed: 10,
  maxSpeed: 28,
  maxDragSpeed: 140,
  settleRate: 1.2,
  linkDistance: 240,
  cursorDistance: 260,
  cursorFollow: 0.9,
  floatDistance: 60,
  floatSpeed: 0.45,
  clearBandShare: 0.5,
  minSideWidth: 90,
  bandPush: 80,
};

// HOW THE NETWORK LOOKS
// One colour, the smoke white of the text, written as RGB so opacity can be added per line. The background web
// stays faint so the main graph in front of it reads first.
export const networkStyle: NetworkStyle = {
  colour: "242, 242, 239",
  nodeRadius: 6,
  nodeOpacity: 0.65,
  link: { opacity: 0.32, width: 2 },
  cursorLink: { opacity: 0.75, width: 2 },
};
