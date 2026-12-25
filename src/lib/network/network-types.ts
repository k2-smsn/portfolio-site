// A point on the canvas, in CSS pixels.
export interface Point {
  x: number;
  y: number;
}

export interface Area {
  width: number;
  height: number;
}

// A turn of the centre line, at a share of the width and the height of the screen.
export interface LineTurn extends Point {
  depth: number;
}

// A node of the mesh. Its level is 0 on the centre line and rises with the distance from it. Its depth is 0 for the
// farthest nodes and 1 for those nearest to the viewer.
export interface MeshNode extends Point {
  level: number;
  depth: number;
}

// A line between two nodes, each named by its place in the mesh's list of nodes. Its level says how it is drawn.
export interface MeshLink {
  from: number;
  to: number;
  level: number;
}

// The places of a triangle's three corners in the list of nodes.
export type Triangle = [number, number, number];

export interface Mesh {
  nodes: MeshNode[];
  links: MeshLink[];
}

export interface NetworkSettings {
  centreLine: LineTurn[];
  reachShare: number;
  leastReach: number;
  fullReach: number;
  lineRoom: number;
  nearRoom: number;
  farRoom: number;
  spread: number;
  spreadEdge: number;
  levels: number;
  dropChance: number;
  rebuildShare: number;
  sway: number;
  farSway: number;
  bendLength: number;
  swaySpeed: number;
  calmShare: number;
  cursorDistance: number;
  lightTime: number;
  pullDistance: number;
  pullLength: number;
  pullGrip: number;
  lineGrip: number;
  pullHold: number;
  pullTime: number;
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

// Colours are the red, green and blue parts as text, so each use can add its own opacity. Lengths are in CSS pixels.
// `links` and `nodes` hold one look for each level.
export interface NetworkStyle {
  line: string;
  point: string;
  depth: { far: DepthLook; near: DepthLook };
  links: LineStyle[];
  nodes: DotStyle[];
  lit: { opacity: number; growth: number };
}

// A source of numbers from 0 up to 1.
export type Random = () => number;
