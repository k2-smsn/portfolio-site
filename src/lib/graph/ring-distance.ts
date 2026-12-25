import type { GraphSettings } from "./graph-settings";
import type { Size } from "./graph-types";

// A neighbour keeps the ring gap from the panel's edge in its direction, so it clears a wide panel at the sides
// and a short one above and below.
export function ringDistance(angle: number, panel: Size, settings: GraphSettings): number {
  return Math.max(settings.minRingRadius, edgeDistance(angle, panel) + settings.ringGap);
}

// How far the edge of a box is from its middle in a direction.
function edgeDistance(angle: number, box: Size): number {
  const across = Math.abs(Math.cos(angle));
  const down = Math.abs(Math.sin(angle));
  const toSide = across > 1e-9 ? box.width / 2 / across : Infinity;
  const toTop = down > 1e-9 ? box.height / 2 / down : Infinity;
  return Math.min(toSide, toTop);
}
