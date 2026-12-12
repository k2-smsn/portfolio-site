import { bandMargin, clearBand } from "./clear-band";
import type { Area, Band, NetworkNode, NetworkSettings } from "./network-types";

// THE SCREEN EDGES
// Nodes keep an inset away from every edge of the screen, so a node never leaves the view, even at the far point of
// its float with its glow around it. These helpers are shared by the files that place, keep and move nodes.

// The inset is `edgeInset`, but never more than half the room a side has left after the band margin, or a quarter of
// the height, so a narrow phone screen or a short window still has room for nodes.
export function edgeInset(area: Area, band: Band, settings: NetworkSettings): number {
  const sideRoom = Math.max(0, band.left - bandMargin(band, settings));
  return Math.min(settings.edgeInset, sideRoom / 2, area.height / 4);
}

// How far a node may float around its spot. It is the distance asked for, but never more than the inset less the
// radius of a lit node, so on a narrow phone screen, where the inset is small, a floating node still stays in view.
export function fitFloat(distance: number, area: Area, settings: NetworkSettings, glowRadius: number): number {
  const inset = edgeInset(area, clearBand(area, settings), settings);
  return Math.min(distance, Math.max(0, inset - glowRadius));
}

// A spot from the top inset down to the bottom inset for a share from 0 up to 1.
export function placeDown(share: number, area: Area, inset: number): number {
  return inset + share * Math.max(0, area.height - 2 * inset);
}

// A node outside the inset, such as after the window got smaller, moves to the nearest spot inside it.
export function keepInside(node: NetworkNode, area: Area, inset: number): NetworkNode {
  return { ...node, x: clamp(node.x, inset, area.width - inset), y: clamp(node.y, inset, area.height - inset) };
}

// A node that drifted past the inset is set back on it and turned round, so it heads back into the screen.
export function bounceOffEdges(node: NetworkNode, area: Area, inset: number): NetworkNode {
  const across = bounceAlong(node.x, node.vx, inset, area.width - inset);
  const down = bounceAlong(node.y, node.vy, inset, area.height - inset);
  return { x: across.at, y: down.at, vx: across.speed, vy: down.speed };
}

function bounceAlong(at: number, speed: number, low: number, high: number): { at: number; speed: number } {
  if (at < low) return { at: low, speed: Math.abs(speed) };
  if (at > high) return { at: high, speed: -Math.abs(speed) };
  return { at, speed };
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}
