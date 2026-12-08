// A point on the canvas, in CSS pixels.
export interface Point {
  x: number;
  y: number;
}

// A node of the background network. Velocity is in CSS pixels per second.
export interface NetworkNode extends Point {
  vx: number;
  vy: number;
}

// The cursor as one frame sees it: where it is and how fast it moved since the last frame.
export interface Cursor extends Point {
  vx: number;
  vy: number;
}

export interface Area {
  width: number;
  height: number;
}

// The clear band down the middle of the screen, from its left edge to its right edge, in CSS pixels.
export interface Band {
  left: number;
  right: number;
}

// A line between two points. Strength is 1 when the points touch and falls to 0 at the reach, and it sets the opacity.
export interface Link {
  from: Point;
  to: Point;
  strength: number;
}

export interface NetworkLinks {
  between: Link[];
  toCursor: Link[];
}

export interface NetworkSettings {
  nodesPerMegapixel: number;
  minNodes: number;
  maxNodes: number;
  minSpeed: number;
  maxSpeed: number;
  maxDragSpeed: number;
  settleRate: number;
  linkDistance: number;
  cursorDistance: number;
  cursorFollow: number;
  floatDistance: number;
  floatSpeed: number;
  clearBandShare: number;
  minSideWidth: number;
  bandPush: number;
  glowReach: number;
}

// A node lit by the cursor. Strength is 1 when the cursor is on the node and falls to 0 at the glow reach.
export interface Glow {
  at: Point;
  strength: number;
}

export interface LineStyle {
  opacity: number;
  width: number;
}

// How a fully lit node looks: its opacity and the width of its halo in CSS pixels.
export interface GlowStyle {
  opacity: number;
  blur: number;
}

export interface NetworkStyle {
  colour: string;
  nodeRadius: number;
  nodeOpacity: number;
  link: LineStyle;
  cursorLink: LineStyle;
  glow: GlowStyle;
}

// A source of numbers from 0 up to 1. Tests pass a fixed sequence so node placement is repeatable.
export type Random = () => number;
