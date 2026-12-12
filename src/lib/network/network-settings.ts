import type { NetworkSettings, NetworkStyle } from "./network-types";

// HOW THE NETWORK BEHAVES
// The node count follows the screen area, so a phone gets a light web and a wide screen a full one. Speeds are in
// CSS pixels per second, and kept slow so the web looks nearly still. The cursor never moves a node. On top of the
// drift each node floats up to `driftFloatDistance` pixels around its path, so it never looks frozen.
// With reduced motion the nodes do not drift and only float in place: up to `floatDistance` pixels from their
// spot. Both floats turn at `floatSpeed` radians a second, which is one loop about every 21 seconds.
// The nodes keep to the left and right sides. A clear band of `clearBandShare` of the screen width runs down the
// middle for the project graph, always leaving each side at least `minSideWidth`. A node that drifts into the band
// is pushed back out by `bandPush` pixels a second, every second, then eases back under `maxSpeed` at `settleRate`.
// The node count follows the area of the sides only. Nodes stay `edgeInset` pixels inside every edge of the screen,
// which is the calm float plus the glow's radius, so no node leaves the view. A drifting node turns back there.
// A node within `glowReach` of the cursor glows, brighter the closer the cursor is.
export const networkSettings: NetworkSettings = {
  nodesPerMegapixel: 60,
  minNodes: 18,
  maxNodes: 80,
  minSpeed: 2,
  maxSpeed: 6,
  settleRate: 1.2,
  linkDistance: 240,
  cursorDistance: 280,
  floatDistance: 40,
  driftFloatDistance: 12,
  floatSpeed: 0.3,
  clearBandShare: 0.72,
  minSideWidth: 90,
  edgeInset: 48,
  bandPush: 80,
  glowReach: 150,
};

// HOW THE NETWORK LOOKS
// One colour, the smoke white of the text, written as RGB so opacity can be added per line. The web stays smoke on
// the black page, so only the graph's nodes carry colour. The dots are small and faint and the lines are thick, so
// the web reads as a mesh of lines. Only a node near the cursor stands out: it brightens towards `glow.opacity`,
// grows up to `glow.radius` pixels and gains a soft halo up to `glow.blur` pixels wide.
export const networkStyle: NetworkStyle = {
  colour: "242, 242, 239",
  nodeRadius: 3,
  nodeOpacity: 0.3,
  link: { opacity: 0.22, width: 2.5 },
  cursorLink: { opacity: 0.7, width: 2.5 },
  glow: { opacity: 1, blur: 66, radius: 8 },
};
