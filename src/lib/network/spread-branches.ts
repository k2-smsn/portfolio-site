import type { Branch, Joint } from "./grow-branches";
import type { MeshLink, SpacePoint } from "./network-types";
import { distanceInSpace, dotProduct, middleOf, placeBeside, pointAlong, wayBetween } from "./space-math";

// Moves the joints of grown branches until they stand evenly around the centre line. Branches that grow at random leave
// some joints almost on top of each other and bare places next to them. Here joints that are too near push each other
// away, and every piece of a branch holds on to its length, so the branches keep their shape. What counts is how near two
// joints come while their branches turn, so they keep apart all the way round. `links` are the pieces of the branches, and
// `room` is how much space a joint needs around it where the scale is 1.
export function spreadBranches(line: Joint[], branches: Branch[], links: MeshLink[], room: number): Branch[] {
  const joints = branches.flatMap(({ growths }) => growths.map(({ to }) => to));
  const knots = [...line.map((joint) => hold(joint, room)), ...branches.flatMap((branch) => loosen(branch, room))];
  const settled = settle(knots, piecesOf(links, [...line, ...joints]));
  const places = new Map(joints.map((joint, index) => [joint, placeOf(settled[line.length + index]!)]));
  return branches.map((branch) => moveBranch(branch, places));
}

// A joint while it is moved. It moves only along the line and towards it or away from it, and stays on the side of it
// where it grew, so the branches still stand all the way round. `along` is how far along the line from the foot of its
// branch it is, and `radius` how far out from the line. The joints of the line itself are fixed.
interface Knot {
  foot: SpacePoint;
  heading: SpacePoint;
  side: SpacePoint;
  along: number;
  radius: number;
  room: number;
  isFixed: boolean;
}

const NO_HEADING: SpacePoint = { x: 0, y: 0, z: 0 };

function hold({ at, scale }: Joint, room: number): Knot {
  return { foot: at, heading: NO_HEADING, side: NO_HEADING, along: 0, radius: 0, room: room * scale, isFixed: true };
}

function loosen({ foot, heading, growths }: Branch, room: number): Knot[] {
  return growths.map(({ to }) => ({ foot, heading, ...placeBeside(to.at, foot, heading), room: room * to.scale, isFixed: false }));
}

// The middle of the circle on which a knot goes round the line, and the knot's own place on that circle.
function centreOf({ foot, heading, along }: Knot): SpacePoint {
  return pointAlong(foot, heading, along);
}

function placeOf(knot: Knot): SpacePoint {
  return pointAlong(centreOf(knot), knot.side, knot.radius);
}

// A piece of a branch between two knots, and the length that it holds on to.
interface Piece {
  from: number;
  to: number;
  length: number;
}

function piecesOf(links: MeshLink[], joints: Joint[]): Piece[] {
  return links.map(({ from, to }) => ({ from, to, length: distanceInSpace(joints[from]!.at, joints[to]!.at) }));
}

// Moves all knots a little in every round. After this many they hardly move any more.
const ROUNDS = 40;

function settle(knots: Knot[], pieces: Piece[]): Knot[] {
  return Array.from({ length: ROUNDS }).reduce<Knot[]>((moved) => moveOnce(moved, pieces), knots);
}

function moveOnce(knots: Knot[], pieces: Piece[]): Knot[] {
  const centres = knots.map(centreOf);
  const pulls = pullsOf(pieces, knots);
  return knots.map((knot, index) => (knot.isFixed ? knot : moveBy(knot, [pushOn(index, knots, centres), pulls[index]!])));
}

// How far a knot moves along the line and away from it.
interface Step {
  along: number;
  radius: number;
}

function moveBy(knot: Knot, steps: Step[]): Knot {
  const along = steps.reduce((sum, step) => sum + step.along, knot.along);
  const radius = steps.reduce((sum, step) => sum + step.radius, knot.radius);
  return { ...knot, along, radius: Math.max(NEAREST * knot.room, radius) };
}

// How near to the line a knot may come, as a share of its room. A knot on the line would look like a part of it.
const NEAREST = 0.5;

// How much of a gap that is too small, or of a piece that has the wrong length, one knot makes good in a round. More is
// faster, but above a half knots start to swing back and forth.
const PUSH = 0.25;
const PULL = 0.3;

// The push of all knots that are too near. Knots go round the line on circles, so the distance between two circles is what
// counts.
function pushOn(index: number, knots: Knot[], centres: SpacePoint[]): Step {
  const [knot, centre] = [knots[index]!, centres[index]!];
  const step = { along: 0, radius: 0 };
  knots.forEach((other, place) => {
    const way = wayBetween(centres[place]!, centre);
    const rise = knot.radius - other.radius;
    const distance = Math.sqrt(dotProduct(way, way) + rise * rise);
    const room = (knot.room + other.room) / 2;
    if (place === index || distance >= room) return;
    const push = (PUSH * (room - distance)) / (distance || 1);
    step.along += push * dotProduct(way, knot.heading);
    step.radius += push * rise;
  });
  return step;
}

// The pull of the pieces on the knots at both of their ends, which brings each piece back to its length.
function pullsOf(pieces: Piece[], knots: Knot[]): Step[] {
  const places = knots.map(placeOf);
  const steps = knots.map(() => ({ along: 0, radius: 0 }));
  for (const { from, to, length } of pieces) {
    const way = wayBetween(places[from]!, places[to]!);
    const distance = Math.sqrt(dotProduct(way, way)) || 1;
    const pull = (PULL * (distance - length)) / distance;
    for (const [end, share] of [[from, pull], [to, -pull]] as const) {
      steps[end]!.along += share * dotProduct(way, knots[end]!.heading);
      steps[end]!.radius += share * dotProduct(way, knots[end]!.side);
    }
  }
  return steps;
}

// The same branch with its joints at their new places.
function moveBranch(branch: Branch, places: Map<Joint, SpacePoint>): Branch {
  const moved = new Map<Joint, Joint>();
  const growths = branch.growths.map(({ from, to }) => {
    const start = moved.get(from) ?? from;
    const at = places.get(to)!;
    const end = { ...to, at, out: start.out + distanceInSpace(start.at, at) };
    moved.set(to, end);
    return { from: start, to: end };
  });
  return { ...branch, growths, middle: middleOf(growths.map(({ to }) => to.at)) };
}
