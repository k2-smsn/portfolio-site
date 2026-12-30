import { centreLine } from "./centre-line";
import type { DepthRange, NetworkSettings, NetworkStyle } from "./network-types";

// WHAT DISTANCE DOES
// How much larger and brighter than usual the farthest and the nearest things are drawn. The mesh is built with the same
// numbers, so the branches are seen from the same place as the nodes and lines on them.
const depth: DepthRange = { far: { size: 0.62, light: 0.7 }, near: { size: 2.1, light: 1.4 } };

// HOW THE MESH IS BUILT AND HOW IT MOVES
// Everything is built around the `centreLine`, which is always the same.
// The reach is `reachShare` of the shorter side of the screen and at least `leastReach` pixels. All other lengths are
// shares of the reach, and nodes and lines are drawn smaller when it is below `fullReach` pixels, so the mesh keeps its
// look on every screen.
// The mesh is seen from `eyeDistance` away. A shorter distance makes near branches larger against far ones.
// The centre line gets thinner from the start to the end of its `lineTaper`, and every branch thins down to a share of
// `branchTaper` at its tip. Nodes get smaller with it.
// Far branches are built larger than near ones, which makes up for a part of how small they look: `evenness` is 0 for none
// of it and 1 for all.
// Branches on the centre line are about `branchLength` long at the usual size, and a fork is
// `forkLength` of what is left of its branch, each give or take a share of `lengthEdge`. `branchJoints` is how many
// joints a branch on the line has, and then a fork of it. At each joint but the last a fork leaves with a chance of
// `forkChance`. Branches lean `lean` radians off the one they grow from, give or take `leanEdge`, and bend by `crook`
// at every joint. After they have grown, their nodes push each other away until each has about `nodeRoom` around it.
// On the screen nodes still pass in front of each other. There they make room for each other once they are less than
// `nodeGap` apart.
// Threads join neighbouring nodes of different branches while they are less than `threadLength` apart in space. A node
// has `threadsPerNode` of them at most.
// The branches turn around the centre line at `turnSpeed` turns a second, each the other way than the one before it. A node
// one reach out on a branch follows about `tipTime` seconds later than the start of the branch, so branches bend as they
// turn.
// Bends run down along the line at `swaySpeed` bends a second. Each is about `bendLength` long. They sway the line by
// up to `lineSway`, and a node one reach out on a branch by up to `sway` more. The farthest nodes sway only `farSway`
// of what the nearest ones do. For a visitor who asks for reduced motion the branches turn and sway at `calmShare` of
// these speeds.
// Nodes within `cursorDistance` of the cursor light up. They do so slowly and fade as slowly: `lightTime` is the
// seconds for about two thirds of the way. Branches that leave the line within `faceDistance` of the cursor turn around
// the line until they face it, at `faceSpeed` turns a second at most. `faceTime` is how gently they start and stop, in
// seconds.
// The cursor also draws the nodes within `pullDistance` a little towards it, by less than `pullLength` times how far out on
// its branch a node is. How strong each pull is counts against the pull of the joined nodes, which is 1: `pullGrip` is the
// cursor's hold on a node next to it, and `pullHold` is how strongly each node holds on to its own place. The nodes of the
// centre line hold on by `lineHold` instead, and the cursor draws them by less than `linePull` reaches. `pullTime` is how
// slowly the pull builds up, and the nodes follow it about `leanTime` seconds later, which makes them start softly.
// Branches follow the cursor as fast for a visitor who asks for reduced motion, because that is slow and only follows their
// own movement.
export const networkSettings: NetworkSettings = {
  centreLine,
  reachShare: 0.25,
  leastReach: 85,
  fullReach: 200,
  depth,
  eyeDistance: 3.3,
  lineTaper: { start: 1.25, end: 0.75 },
  branchTaper: 0.65,
  branchLength: 1.22,
  forkLength: 0.6,
  lengthEdge: 0.2,
  branchJoints: [3, 1],
  forkChance: 0.6,
  lean: 0.8,
  leanEdge: 0.2,
  crook: 0.2,
  evenness: 0.6,
  nodeRoom: 0.33,
  nodeGap: 0.24,
  threadLength: 0.8,
  threadsPerNode: 3,
  rebuildShare: 0.2,
  turnSpeed: 0.03,
  tipTime: 1.2,
  sway: 0.32,
  lineSway: 0.22,
  farSway: 0.3,
  bendLength: 0.9,
  swaySpeed: 0.2,
  calmShare: 0.45,
  cursorDistance: 0.95,
  lightTime: 0.5,
  faceDistance: 3,
  faceSpeed: 0.15,
  faceTime: 1.5,
  pullDistance: 3.5,
  pullLength: 0.33,
  pullGrip: 0.3,
  pullHold: 0.12,
  lineHold: 0.55,
  linePull: 0.6,
  pullTime: 0.25,
  leanTime: 0.45,
};

// HOW THE MESH LOOKS
// The mesh looks like the wireframe of a tree branch in space: thin smoke white lines on black and small round points.
// It is a background, so it is dim enough for everything on the page to stand out from it. The centre line is the
// thickest and brightest, and each level of branches is thinner and fainter. `lit` is how much a node next to the
// cursor brightens, and by what share of its size it grows. All opacities are low, so that even the nearest lines and
// nodes stay well below full white and the white looks flat and muted. Only a node next to the cursor comes close to
// it.
export const networkStyle: NetworkStyle = {
  line: "242, 242, 239",
  point: "242, 242, 239",
  depth,
  links: [
    { opacity: 0.26, width: 2 },
    { opacity: 0.17, width: 1.5 },
    { opacity: 0.15, width: 1.3 },
  ],
  nodes: [
    { opacity: 0.42, radius: 3.6 },
    { opacity: 0.34, radius: 3.5 },
    { opacity: 0.3, radius: 3.5 },
  ],
  lit: { opacity: 1, growth: 0.8 },
};
