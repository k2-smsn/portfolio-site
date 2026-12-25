import type { DepthLook, NetworkStyle } from "./network-types";

// How large and bright something at a depth is drawn. Far things are small and faint and near ones are large and
// bright, which makes the flat mesh look like one in space. The size follows the rule of perspective, where something
// half as far away looks twice as large. So sizes grow slowly at first and fast close to the viewer.
export function lookAtDepth(depth: number, { depth: { far, near } }: NetworkStyle): DepthLook {
  return { size: 1 / mix(1 / far.size, 1 / near.size, depth), light: mix(far.light, near.light, depth) };
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}
