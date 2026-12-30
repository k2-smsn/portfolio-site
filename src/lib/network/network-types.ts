// A point on the canvas, in CSS pixels.
export interface Point {
  x: number;
  y: number;
}

// A point in space, in the same pixels. `z` is how far it is towards the viewer, and at 0 things have their usual size.
export interface SpacePoint extends Point {
  z: number;
}

export interface Area {
  width: number;
  height: number;
}

// A turn of the centre line, at a share of the width and the height of the screen.
export interface LineTurn extends Point {
  depth: number;
}

// A node of the mesh. Its level is 0 on the centre line, 1 on the branches that leave it, and one more at every fork
// from there. Its depth is 0 for the farthest nodes and 1 for those nearest to the viewer. Its thickness is how thick the
// branch is there, where 1 is as thick as its level says. `out` is how far along the branches it is from the centre line,
// in pixels at its depth.
export interface MeshNode extends Point {
  level: number;
  depth: number;
  thickness: number;
  out: number;
}

// A line between two nodes, each named by its place in the mesh's list of nodes. Its level says how it is drawn. Its
// strength is how much of that it shows, from 0 to 1. A line of a branch starts at the node that is nearer to the centre
// line.
export interface MeshLink {
  from: number;
  to: number;
  level: number;
  strength: number;
}

export interface Mesh {
  nodes: MeshNode[];
  links: MeshLink[];
}

export interface NetworkSettings {
  centreLine: LineTurn[];
  reachShare: number;
  leastReach: number;
  fullReach: number;
  depth: DepthRange;
  eyeDistance: number;
  lineTaper: { start: number; end: number };
  branchTaper: number;
  branchLength: number;
  forkLength: number;
  lengthEdge: number;
  branchJoints: number[];
  forkChance: number;
  lean: number;
  leanEdge: number;
  crook: number;
  evenness: number;
  nodeRoom: number;
  nodeGap: number;
  threadLength: number;
  threadsPerNode: number;
  rebuildShare: number;
  turnSpeed: number;
  tipTime: number;
  sway: number;
  lineSway: number;
  farSway: number;
  bendLength: number;
  swaySpeed: number;
  calmShare: number;
  cursorDistance: number;
  lightTime: number;
  faceDistance: number;
  faceSpeed: number;
  faceTime: number;
  pullDistance: number;
  pullLength: number;
  pullGrip: number;
  pullHold: number;
  lineHold: number;
  linePull: number;
  pullTime: number;
  leanTime: number;
}

export interface LineStyle {
  opacity: number;
  width: number;
}

export interface DotStyle {
  opacity: number;
  radius: number;
}

// How much larger and brighter than usual something is drawn, where 1 is as usual.
export interface DepthLook {
  size: number;
  light: number;
}

// How the farthest and the nearest things look.
export interface DepthRange {
  far: DepthLook;
  near: DepthLook;
}

// Colours are the red, green and blue parts as text, so each use can add its own opacity. Lengths are in CSS pixels.
// `links` and `nodes` hold one look for each level.
export interface NetworkStyle {
  line: string;
  point: string;
  depth: DepthRange;
  links: LineStyle[];
  nodes: DotStyle[];
  lit: { opacity: number; growth: number };
}

// A source of numbers from 0 up to 1.
export type Random = () => number;
