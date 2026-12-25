import { centreLine } from "./centre-line";
import type { NetworkSettings, NetworkStyle } from "./network-types";

// HOW THE MESH IS BUILT AND HOW IT MOVES
// Everything is built around the `centreLine`, which is always the same.
// The reach is `reachShare` of the shorter side of the screen and at least `leastReach` pixels. All other lengths are
// shares of the reach, and nodes and lines are drawn smaller when it is below `fullReach` pixels, so the mesh keeps its
// look on every screen.
// The other nodes stand at least `lineRoom` from the line and go as far as the `spread`, give or take a share of
// `spreadEdge`. They keep `nearRoom` between them beside the line and `farRoom` at the spread, so the triangles get
// larger on the way out. That way is split into `levels`.
// A line is left out with a chance of `dropChance`.
// Bends of up to about `sway` run down the line at `swaySpeed` bends a second, or at `calmShare` of that for a visitor
// who asks for reduced motion. Each is about `bendLength` long. The farthest nodes move only `farSway` of what the
// nearest ones do.
// Nodes within `cursorDistance` of the cursor light up. They do so slowly and fade as slowly: `lightTime` is the seconds for about two thirds of the way.
// The mesh is like a net of rubber. The cursor pulls the nodes within `pullDistance` towards it, by less than
// `pullLength`, and they drag the centre line and the rest of the mesh along. How strong each pull is counts against the
// pull of the joined nodes, which is 1: `pullGrip` is the cursor's hold on a node next to it, `lineGrip` its weaker
// hold on the centre line, which keeps nodes from sliding over the line, and `pullHold` is how strongly each node holds on
// to its own place. `pullTime` is how slowly all of it moves. A visitor who asks for reduced motion gets the same pull,
// because it is small and only follows their own movement.
export const networkSettings: NetworkSettings = {
  centreLine,
  reachShare: 0.25,
  leastReach: 85,
  fullReach: 200,
  lineRoom: 0.12,
  nearRoom: 0.17,
  farRoom: 0.62,
  spread: 1,
  spreadEdge: 0.15,
  levels: 4,
  dropChance: 0.14,
  rebuildShare: 0.2,
  sway: 0.08,
  farSway: 0.3,
  bendLength: 0.9,
  swaySpeed: 0.2,
  calmShare: 0.45,
  cursorDistance: 0.95,
  lightTime: 0.5,
  pullDistance: 4,
  pullLength: 2,
  pullGrip: 0.15,
  lineGrip: 0.1,
  pullHold: 0.1,
  pullTime: 0.13,
};

// HOW THE MESH LOOKS
// The mesh looks like a wireframe hologram in space: thin smoke white lines on black and small round points. It is a
// background, so it is dim enough for everything on the page to stand out from it. The centre line is the brightest,
// and each level out from it is fainter. `lit` is how much a node next to the cursor brightens and grows.
// All opacities are low, so that even the nearest lines and nodes stay well below full white and the white looks flat
// and muted. Only a node next to the cursor comes close to it.
// `depth` is what distance does: how much larger and brighter than usual the farthest and the nearest things are drawn.
export const networkStyle: NetworkStyle = {
  line: "242, 242, 239",
  point: "242, 242, 239",
  depth: { far: { size: 0.5, light: 0.55 }, near: { size: 3, light: 1.4 } },
  links: [
    { opacity: 0.26, width: 2 },
    { opacity: 0.17, width: 1.35 },
    { opacity: 0.15, width: 1.3 },
    { opacity: 0.13, width: 1.15 },
    { opacity: 0.11, width: 1.1 },
  ],
  nodes: [
    { opacity: 0.42, radius: 2.8 },
    { opacity: 0.34, radius: 2.25 },
    { opacity: 0.3, radius: 2 },
    { opacity: 0.27, radius: 1.7 },
    { opacity: 0.25, radius: 1.7 },
  ],
  lit: { opacity: 1, growth: 3.5 },
};
