import { lookAtDepth } from "./look-at-depth";
import { pointBetween } from "./network-math";
import type { LineStyle, MeshLink, MeshNode, NetworkStyle, Point } from "./network-types";

// A line that has another width at each end.
export interface Taper {
  from: Point;
  to: Point;
  fromWidth: number;
  toWidth: number;
}

// Tapers that are all as bright.
export interface Shade {
  opacity: number;
  tapers: Taper[];
}

// Cuts lines into pieces and groups the pieces by how bright they are, from faint to bright. A line then gets thinner
// and fainter piece by piece towards an end that is far away. `looks` holds how the lines of each level look at a
// middle depth. Every piece takes time to draw, so a line is only cut where it changes to another shade.
export function cutLinks(nodes: MeshNode[], links: MeshLink[], looks: LineStyle[], style: NetworkStyle): Shade[] {
  const shades = Array.from({ length: SHADES + 1 }, (_, shade): Shade => ({ opacity: (shade / SHADES) ** 2, tapers: [] }));
  for (const { from, to, level, strength } of links) {
    const [start, end] = [nodes[from]!, nodes[to]!].map((node) => endAt(node, looks[level]!, strength, style)) as [End, End];
    cut(start, end).forEach((taper, index) => shades[start.shade + index * Math.sign(end.shade - start.shade)]!.tapers.push(taper));
  }
  return shades.filter(({ tapers }) => tapers.length > 0);
}

// All opacities are rounded to this many shades.
const SHADES = 14;

interface End {
  at: Point;
  width: number;
  shade: number;
}

function endAt(node: MeshNode, look: LineStyle, strength: number, style: NetworkStyle): End {
  const { size, light } = lookAtDepth(node.depth, style);
  return { at: node, width: look.width * size * node.thickness, shade: shadeOf(Math.min(1, look.opacity * light) * strength) };
}

// The shades lie closer together the fainter they are, because the eye sees small steps better there.
function shadeOf(opacity: number): number {
  return Math.round(Math.sqrt(opacity) * SHADES);
}

// One piece for each shade from the start to the end.
function cut(start: End, end: End): Taper[] {
  const count = 1 + Math.abs(end.shade - start.shade);
  const widthAt = (share: number) => start.width + (end.width - start.width) * share;
  return Array.from({ length: count }, (_, index) => ({
    from: pointBetween(start.at, end.at, index / count),
    to: pointBetween(start.at, end.at, (index + 1) / count),
    fromWidth: widthAt(index / count),
    toWidth: widthAt((index + 1) / count),
  }));
}
