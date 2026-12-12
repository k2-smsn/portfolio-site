import { clearBand, pushOutOfBand } from "./clear-band";
import type { Area, NetworkNode, NetworkSettings } from "./network-types";
import { bounceOffEdges, edgeInset } from "./screen-edges";

// Moves every node one frame forward. The cursor never moves a node. A node that drifts into the clear band down
// the middle is pushed back out to its side, then eases back to its cruising speed. A node that reaches the inset
// from an edge of the screen turns back, so it never leaves the view.
export function stepNodes(nodes: NetworkNode[], area: Area, settings: NetworkSettings, seconds: number): NetworkNode[] {
  const band = clearBand(area, settings);
  const inset = edgeInset(area, band, settings);
  return nodes.map((node) => {
    const pushed = pushOutOfBand(node, band, settings, seconds);
    const settled = settleSpeed(pushed, settings, seconds);
    const moved = moveNode(settled, seconds);
    return bounceOffEdges(moved, area, inset);
  });
}

// A node faster than the cruising limit, after the band pushed it, slows back towards that limit.
function settleSpeed(node: NetworkNode, settings: NetworkSettings, seconds: number): NetworkNode {
  const speed = Math.hypot(node.vx, node.vy);
  if (speed <= settings.maxSpeed) return node;
  const eased = settings.maxSpeed + (speed - settings.maxSpeed) * Math.exp(-settings.settleRate * seconds);
  const scale = eased / speed;
  return { ...node, vx: node.vx * scale, vy: node.vy * scale };
}

function moveNode(node: NetworkNode, seconds: number): NetworkNode {
  return { ...node, x: node.x + node.vx * seconds, y: node.y + node.vy * seconds };
}
