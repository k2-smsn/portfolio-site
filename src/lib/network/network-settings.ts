import type { NetworkSettings, NetworkStyle } from "./network-types";

// HOW THE NETWORK BEHAVES
// The node count follows the screen area, so a phone gets a light web and a wide screen a full one. Speeds are in
// CSS pixels per second. A node pushed by the cursor may go up to `maxDragSpeed`, then eases back under `maxSpeed`
// at `settleRate`. `cursorFollow` is how much of the cursor's own movement a node right under it picks up each second.
// With reduced motion the nodes float in place instead: up to `floatDistance` pixels from their spot, at
// `floatSpeed` radians a second, which is one loop about every 21 seconds.
// The nodes keep to the left and right sides. A clear band of `clearBandShare` of the screen width runs down the
// middle for the project graph, always leaving each side at least `minSideWidth`. A node that drifts into the band
// is pushed back out by `bandPush` pixels a second, every second. The node count follows the area of the sides only.
// A node within `glowReach` of the cursor glows, brighter the closer the cursor is.
export const networkSettings: NetworkSettings = {
  nodesPerMegapixel: 60,
  minNodes: 18,
  maxNodes: 80,
  minSpeed: 6,
  maxSpeed: 18,
  maxDragSpeed: 140,
  settleRate: 1.2,
  linkDistance: 240,
  cursorDistance: 180,
  cursorFollow: 0.9,
  floatDistance: 40,
  floatSpeed: 0.3,
  clearBandShare: 0.72,
  minSideWidth: 90,
  bandPush: 80,
  glowReach: 90,
};

// HOW THE NETWORK LOOKS
// One colour, the smoke white of the text, written as RGB so opacity can be added per line. The web stays smoke on
// the black page, so only the graph's nodes carry colour. It stays faint so the main graph in front of it reads first. Only a node near the cursor stands out: it brightens
// towards `glow.opacity` and gains a soft halo up to `glow.blur` pixels wide.
export const networkStyle: NetworkStyle = {
  colour: "242, 242, 239",
  nodeRadius: 4,
  nodeOpacity: 0.3,
  link: { opacity: 0.14, width: 1 },
  cursorLink: { opacity: 0.4, width: 1 },
  glow: { opacity: 1, blur: 14 },
};
