import { bell, distanceBetween, easedShare, pointBetween } from "./network-math";
import type { Mesh, MeshNode, NetworkSettings, Point } from "./network-types";

// How far the cursor has drawn each node from its place a moment after it was as in `offsets`. The mesh behaves like soft
// rubber. The cursor pulls the nodes around it, every node pulls the ones it is joined to, and all of them hold on to their
// own place. The centre line holds on more strongly than the branches, so it follows less far than their tips. A node goes a
// share of the way to where these pulls balance and never past it, so nothing bounces. The share follows the time that has
// passed, so the mesh is about as slow on every screen. `reach` is the length that the pull distances are a share of.
export function pullMesh(offsets: Point[], { nodes, links }: Mesh, cursor: Point | null, reach: number, seconds: number, settings: NetworkSettings): Point[] {
  const drags = averageOfJoined(nodes.map((_, index) => offsets[index] ?? IN_PLACE), links);
  const share = easedShare(seconds, settings.pullTime);
  return nodes.map((node, index) => {
    const hold = node.level === 0 ? settings.lineHold : settings.pullHold;
    const goal = balance(gripOn(node, cursor, reach, settings), drags[index]!, hold);
    return pointBetween(offsets[index] ?? IN_PLACE, goal, share);
  });
}

const IN_PLACE: Point = { x: 0, y: 0 };

// How far the cursor would take a node, and how strongly it pulls.
interface Grip {
  pull: Point;
  strength: number;
}

const NO_GRIP: Grip = { pull: IN_PLACE, strength: 0 };

// The grip is strongest on the nodes next to the cursor and fades out towards the pull distance, so nodes lean out
// gently to a cursor that comes near and never leap at it.
function gripOn(node: MeshNode, cursor: Point | null, reach: number, settings: NetworkSettings): Grip {
  if (!cursor) return NO_GRIP;
  const distance = distanceBetween(node, cursor);
  const strength = settings.pullGrip * bell(distance, settings.pullDistance * reach);
  return strength === 0 ? NO_GRIP : { pull: stretchTo(cursor, node, distance, limitOf(node, reach, settings)), strength };
}

// How far the cursor can take a node at most. The further out on its branch a node is, the further it can go, so tips move
// the most and short branches are not torn out of shape. The nodes of the centre line can all go as far as each other.
function limitOf(node: MeshNode, reach: number, { pullLength, linePull }: NetworkSettings): number {
  return node.level === 0 ? linePull * reach : pullLength * node.out;
}

// Rubber follows closely at first and resists more the further it is stretched, up to the limit.
function stretchTo(cursor: Point, node: Point, distance: number, limit: number): Point {
  const share = distance === 0 || limit === 0 ? 0 : (limit * Math.tanh(distance / limit)) / distance;
  return { x: (cursor.x - node.x) * share, y: (cursor.y - node.y) * share };
}

// For each node, how far the nodes it is joined to are from their places on average.
function averageOfJoined(offsets: Point[], links: Mesh["links"]): Point[] {
  const sums = offsets.map(() => ({ x: 0, y: 0, count: 0 }));
  for (const { from, to } of links) {
    for (const [one, other] of [[from, to], [to, from]] as const) {
      sums[one]!.x += offsets[other]!.x;
      sums[one]!.y += offsets[other]!.y;
      sums[one]!.count++;
    }
  }
  return sums.map(({ x, y, count }) => ({ x: x / (count || 1), y: y / (count || 1) }));
}

// Where a node comes to rest between the cursor, the nodes it is joined to and its own place. The joined nodes pull with
// a strength of 1, and `hold` is how strongly the node holds on to its place.
function balance({ pull, strength }: Grip, drag: Point, hold: number): Point {
  const total = strength + 1 + hold;
  return { x: (strength * pull.x + drag.x) / total, y: (strength * pull.y + drag.y) / total };
}
