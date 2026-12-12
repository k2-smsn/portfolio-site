import type { Area, Band, NetworkNode, NetworkSettings, Point } from "./network-types";

// THE CLEAR BAND
// A strip down the middle of the screen that the background nodes stay out of, so the web gathers on the left and
// right sides and leaves the middle to the project graph. These helpers are shared by the files that place, keep,
// move and join nodes.

// The band takes `clearBandShare` of the screen width, but always leaves each side at least `minSideWidth`, so a
// narrow phone screen still shows some web.
export function clearBand(area: Area, settings: NetworkSettings): Band {
  const wanted = area.width * settings.clearBandShare;
  const width = Math.max(0, Math.min(wanted, area.width - 2 * settings.minSideWidth));
  return { left: (area.width - width) / 2, right: (area.width + width) / 2 };
}

// The width of both sides together.
export function sidesWidth(area: Area, band: Band): number {
  return area.width - (band.right - band.left);
}

// How far a placed node keeps from the band. It is the float distance, so a floating node of the calm web never
// reaches the band, but never more than half a side, so a narrow side still has room for nodes.
export function bandMargin(band: Band, settings: NetworkSettings): number {
  return Math.min(settings.floatDistance, band.left / 2);
}

export type Side = "left" | "right";

// A spot across the given side for a share from 0 up to 1, kept the margin away from the band and the inset away
// from the outer edge of the screen.
export function placeOnSide(side: Side, share: number, band: Band, margin: number, inset: number): number {
  const room = Math.max(0, band.left - margin - inset);
  return side === "left" ? inset + share * room : band.right + margin + share * room;
}

// The side of the band a point is on, counting from the band's middle.
export function sideOf(x: number, band: Band): Side {
  return towardsLeft(x, band) ? "left" : "right";
}

// A node inside the band, or within the margin of it, moves out to the nearer side, just past the margin.
export function keepClearOfBand(node: NetworkNode, band: Band, margin: number): NetworkNode {
  if (node.x <= band.left - margin || node.x >= band.right + margin) return node;
  return { ...node, x: towardsLeft(node.x, band) ? band.left - margin : band.right + margin };
}

// A node that drifted into the band is pushed back towards the nearer side by `bandPush` pixels a second, every
// second it stays inside. It turns round smoothly instead of bouncing off a hard edge, and how deep it gets depends
// on how fast it came in.
export function pushOutOfBand(node: NetworkNode, band: Band, settings: NetworkSettings, seconds: number): NetworkNode {
  if (node.x <= band.left || node.x >= band.right) return node;
  const direction = towardsLeft(node.x, band) ? -1 : 1;
  return { ...node, vx: node.vx + direction * settings.bandPush * seconds };
}

// A line crosses the band when one end is on the left side and the other on the right. A band of no width, on a
// screen with room for the sides only, is crossed by nothing.
export function crossesBand(from: Point, to: Point, band: Band): boolean {
  if (band.right <= band.left) return false;
  return Math.min(from.x, to.x) <= band.left && Math.max(from.x, to.x) >= band.right;
}

function towardsLeft(x: number, band: Band): boolean {
  return x < (band.left + band.right) / 2;
}
