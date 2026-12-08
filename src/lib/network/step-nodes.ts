import { clearBand, pushOutOfBand } from "./clear-band";
import { closeness, distanceBetween, wrapCoordinate } from "./network-math";
import type { Area, Cursor, NetworkNode, NetworkSettings } from "./network-types";

// Moves every node one frame forward. A moving cursor drags the nodes near it along, like a hand through water.
// A cursor that holds still pushes nothing, so nodes never pile up under it. A node that drifts or is dragged
// into the clear band down the middle is pushed back out to its side.
export function stepNodes(nodes: NetworkNode[], area: Area, cursor: Cursor | null, settings: NetworkSettings, seconds: number): NetworkNode[] {
  const band = clearBand(area, settings);
  return nodes.map((node) => {
    const followed = followCursor(node, cursor, settings, seconds);
    const pushed = pushOutOfBand(followed, band, settings, seconds);
    const settled = settleSpeed(pushed, settings, seconds);
    const moved = moveNode(settled, seconds);

    return { ...moved, x: wrapCoordinate(moved.x, area.width), y: wrapCoordinate(moved.y, area.height) };
  });
}

function followCursor(node: NetworkNode, cursor: Cursor | null, settings: NetworkSettings, seconds: number): NetworkNode {
  if (!cursor) return node;
  const pull = closeness(distanceBetween(node, cursor), settings.cursorDistance) * settings.cursorFollow * seconds;
  return { ...node, vx: node.vx + cursor.vx * pull, vy: node.vy + cursor.vy * pull };
}

// A node faster than the cruising limit slows back towards it, so a stirred part of the web calms down after the
// cursor leaves. It never goes faster than the drag limit, however hard the cursor flicks.
function settleSpeed(node: NetworkNode, settings: NetworkSettings, seconds: number): NetworkNode {
  const speed = Math.hypot(node.vx, node.vy);
  if (speed <= settings.maxSpeed) return node;
  const eased = settings.maxSpeed + (speed - settings.maxSpeed) * Math.exp(-settings.settleRate * seconds);
  const scale = Math.min(settings.maxDragSpeed, eased) / speed;
  return { ...node, vx: node.vx * scale, vy: node.vy * scale };
}

function moveNode(node: NetworkNode, seconds: number): NetworkNode {
  return { ...node, x: node.x + node.vx * seconds, y: node.y + node.vy * seconds };
}
