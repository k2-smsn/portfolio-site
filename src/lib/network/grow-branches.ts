import { around } from "./network-math";
import type { NetworkSettings, Random, SpacePoint } from "./network-types";
import { headingTo, leanFrom, middleOf, pointAlong } from "./space-math";

// A place in space where a branch bends, forks or ends. `out` is how far along the branches it is from the centre line.
export interface Joint {
  at: SpacePoint;
  level: number;
  thickness: number;
  out: number;
}

// A straight piece of a branch.
export interface Growth {
  from: Joint;
  to: Joint;
}

// A branch on the centre line with everything that grew on it. It leaves the line at `foot`, where the line runs along the
// heading. `middle` is the middle of all its joints, which shows to which side of the line it stands.
export interface Branch {
  foot: SpacePoint;
  heading: SpacePoint;
  middle: SpacePoint;
  growths: Growth[];
}

// Grows branches from every turn of the centre line except its ends, the way they grow on a tree. Each leans forward
// and leaves the line on another side than the one before it, so they stand all the way round it: some rise, some hang,
// some come towards the viewer and some go away. Thick parts of the line carry longer branches than thin ones.
export function growBranches(line: Joint[], reach: number, settings: NetworkSettings, random: Random): Branch[] {
  const firstRound = random() * 2 * Math.PI;
  return line.slice(1, -1).map((from, index) => {
    const heading = headingTo(line[index]!.at, line[index + 2]!.at);
    const length = settings.branchLength * reach * from.thickness;
    const sprout = sproutFrom(from, heading, length, firstRound + index * NEXT_ROUND, settings, random);
    const growths = growBranch(sprout, settings, random);
    return { foot: from.at, heading, middle: middleOf(growths.map(({ to }) => to.at)), growths };
  });
}

// How far round its branch each fork is from the one before it, in radians. This is the angle between the leaves of most
// plants. It never comes back to the same side, so no fork grows right behind another.
const NEXT_ROUND = 2.4;

// The part of a branch that is still to grow. `round` is the side on which it left the branch it grows from.
interface Sprout {
  from: Joint;
  level: number;
  heading: SpacePoint;
  round: number;
  length: number;
  joints: number;
}

// A new branch that leaves a joint. Its length and its lean are a little random.
function sproutFrom(from: Joint, heading: SpacePoint, length: number, round: number, settings: NetworkSettings, random: Random): Sprout {
  const { lean, leanEdge, lengthEdge, branchJoints } = settings;
  const level = from.level + 1;
  return {
    from,
    level,
    heading: leanFrom(heading, lean + around(leanEdge, random), round),
    round,
    length: length * (1 + around(lengthEdge, random)),
    joints: branchJoints[level - 1]!,
  };
}

// Grows a branch up to its next joint, then the fork that leaves it there, and then the rest of the branch.
function growBranch(sprout: Sprout, settings: NetworkSettings, random: Random): Growth[] {
  const grown = { from: sprout.from, to: nextJoint(sprout, settings) };
  if (sprout.joints === 1) return [grown];
  const rest = restOf(sprout, grown.to, settings);
  return [grown, ...growFork(rest, sprout.heading, settings, random), ...growBranch(rest, settings, random)];
}

function nextJoint({ from, level, heading, length, joints }: Sprout, { branchJoints, branchTaper }: NetworkSettings): Joint {
  const thickness = from.thickness * branchTaper ** (1 / branchJoints[level - 1]!);
  const piece = length * shareOfNext(joints);
  return { at: pointAlong(from.at, heading, piece), level, thickness, out: from.out + piece };
}

// How much of the length that is left goes to the next piece. Pieces get shorter on the way to the tip.
function shareOfNext(joints: number): number {
  return Math.min(1, 1.2 / joints);
}

// What is left of a branch after its next joint. It bends away from the side where the fork leaves it.
function restOf(sprout: Sprout, from: Joint, { crook }: NetworkSettings): Sprout {
  const round = sprout.round + NEXT_ROUND;
  const heading = leanFrom(sprout.heading, crook, round + Math.PI);
  return { ...sprout, from, heading, round, length: sprout.length * (1 - shareOfNext(sprout.joints)), joints: sprout.joints - 1 };
}

// The fork at the start of the rest of a branch, if there is one. Its length follows that of the rest, so forks get shorter
// on the way to the tip.
function growFork(rest: Sprout, heading: SpacePoint, settings: NetworkSettings, random: Random): Growth[] {
  const isLastLevel = rest.level === settings.branchJoints.length;
  if (isLastLevel || random() > settings.forkChance) return [];
  return growBranch(sproutFrom(rest.from, heading, rest.length * settings.forkLength, rest.round, settings, random), settings, random);
}
