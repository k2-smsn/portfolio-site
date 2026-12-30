import { directionTo, placeBeside, pointFrom } from "./network-math";
import type { Area, MeshNode, NetworkSettings, Point } from "./network-types";
import { onScreen, reachOn } from "./on-screen";
import { smoothNoise } from "./smooth-noise";

// Where the nodes are at a moment. New random bends keep starting at the start of the centre line and run down along it, so
// each part of the mesh does what the one before it did a moment earlier. The bends are a random curve, so the movement
// never repeats. The line itself sways a little and carries the branches along. These swing more towards their tips, and
// the tips come later, so branches bend. Near nodes move further than far ones, as they would seem to in space.
export function swayMesh(nodes: MeshNode[], area: Area, seconds: number, seed: number, settings: NetworkSettings): MeshNode[] {
  const reach = reachOn(area, settings);
  const [start, end] = [settings.centreLine[0]!, settings.centreLine.at(-1)!].map((turn) => onScreen(turn, area)) as [Point, Point];
  const direction = directionTo(start, end);
  return nodes.map((node) => {
    const { along } = placeBeside(node, start, direction);
    const out = Math.min(1, node.out / reach);
    const at = (along / reach + TRAIL * out) / settings.bendLength - seconds * settings.swaySpeed;
    const swing = reach * (settings.lineSway + settings.sway * out) * (settings.farSway + (1 - settings.farSway) * node.depth);
    const moved = pointFrom(node, direction + Math.PI / 2, swing * bendAt(seed, at));
    return { ...node, ...pointFrom(moved, direction, swing * ALONG * smoothNoise(seed + 2, at)) };
  });
}

// How much later a node one reach out on a branch follows, in reaches, and how far nodes move along the line against across
// it.
const TRAIL = 0.8;
const ALONG = 0.45;

// Large bends with smaller, quicker ones on top.
function bendAt(seed: number, at: number): number {
  return 0.75 * smoothNoise(seed, at) + 0.25 * smoothNoise(seed + 1, at * 2.3);
}
