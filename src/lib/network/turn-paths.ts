import type { Branch, Joint } from "./grow-branches";
import type { SpacePoint } from "./network-types";
import { distanceInSpace, turnsAround } from "./space-math";

// The circle on which a joint goes round while its branch turns around the centre line at `foot`. A joint of the line does
// not turn, so its circle has no size, and it has no branch.
export interface TurnPath {
  branch: Branch | null;
  foot: SpacePoint;
  centre: SpacePoint;
  radius: number;
}

// One for each joint, in the order of the mesh's list of nodes.
export function pathsOf(line: Joint[], branches: Branch[]): TurnPath[] {
  return [
    ...line.map(({ at }) => ({ branch: null, foot: at, centre: at, radius: 0 })),
    ...branches.flatMap((branch) => branch.growths.map(({ to }) => ({ branch, foot: branch.foot, ...turnsAround(to.at, branch.foot, branch.heading) }))),
  ];
}

// How near two joints come to each other at some point of a turn. The line is nearly straight between two branches, so
// their joints are nearest to each other when both are on the same side of it.
export function distanceBetweenPaths(one: TurnPath, other: TurnPath): number {
  return Math.hypot(distanceInSpace(one.centre, other.centre), one.radius - other.radius);
}
