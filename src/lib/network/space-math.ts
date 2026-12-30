import type { SpacePoint } from "./network-types";

// Small helpers for points and headings in space. A heading is a direction, kept as a point at a distance of 1.

export function distanceInSpace(a: SpacePoint, b: SpacePoint): number {
  return lengthOf(add(b, a, -1));
}

export function headingTo(from: SpacePoint, to: SpacePoint): SpacePoint {
  return toLengthOne({ x: to.x - from.x, y: to.y - from.y, z: to.z - from.z });
}

// The way from one point to another, as a point seen from the first one.
export function wayBetween(from: SpacePoint, to: SpacePoint): SpacePoint {
  return add(to, from, -1);
}

// The point that lies this far from another along a heading.
export function pointAlong(from: SpacePoint, heading: SpacePoint, distance: number): SpacePoint {
  return add(from, heading, distance);
}

// The heading that leans this far off another one, in radians. `round` says to which side, as an angle around the
// first heading.
export function leanFrom(heading: SpacePoint, lean: number, round: number): SpacePoint {
  const [across, over] = sidesOf(heading);
  const side = add(scale(across, Math.cos(round)), over, Math.sin(round));
  return add(scale(heading, Math.cos(lean)), side, Math.sin(lean));
}

// Where a point comes to when it turns by an angle, in radians, around a straight line. The line runs through `centre`
// along a heading.
export function turnAround(point: SpacePoint, centre: SpacePoint, heading: SpacePoint, angle: number): SpacePoint {
  const { along, aside } = placeAround(point, centre, heading);
  const turned = add(scale(aside, Math.cos(angle)), crossProduct(heading, aside), Math.sin(angle));
  return add(add(centre, along, 1), turned, 1);
}

// The circle on which `turnAround` moves a point.
export function turnsAround(point: SpacePoint, centre: SpacePoint, heading: SpacePoint): { centre: SpacePoint; radius: number } {
  const { along, aside } = placeAround(point, centre, heading);
  return { centre: add(centre, along, 1), radius: lengthOf(aside) };
}

// Where a point stands beside a straight line through `centre` along a heading: how far along the line, how far out from it,
// and the heading from the line to the point.
export function placeBeside(point: SpacePoint, centre: SpacePoint, heading: SpacePoint): { along: number; radius: number; side: SpacePoint } {
  const { along, aside } = placeAround(point, centre, heading);
  return { along: dotProduct(along, heading), radius: lengthOf(aside), side: toLengthOne(aside) };
}

// How far a point must turn around a straight line, as in `turnAround`, to stand on the same side of it as another point.
// This is at most half a turn either way, in radians.
export function angleBetween(from: SpacePoint, to: SpacePoint, centre: SpacePoint, heading: SpacePoint): number {
  const [start, end] = [placeAround(from, centre, heading).aside, placeAround(to, centre, heading).aside];
  return Math.atan2(dotProduct(heading, crossProduct(start, end)), dotProduct(start, end));
}

// How much of the way from `centre` to a point leads away from a straight line through it: 0 for a point on the line and 1
// for one straight beside `centre`.
export function shareBeside(point: SpacePoint, centre: SpacePoint, heading: SpacePoint): number {
  return lengthOf(placeAround(point, centre, heading).aside) / (lengthOf(add(point, centre, -1)) || 1);
}

// The point in the middle of others.
export function middleOf(points: SpacePoint[]): SpacePoint {
  const sum = points.reduce((total, point) => add(total, point, 1), { x: 0, y: 0, z: 0 });
  return scale(sum, 1 / points.length);
}

// The way from `centre` to a point, as the part along a heading and the part at right angles to it.
function placeAround(point: SpacePoint, centre: SpacePoint, heading: SpacePoint): { along: SpacePoint; aside: SpacePoint } {
  const from = add(point, centre, -1);
  const along = scale(heading, dotProduct(heading, from));
  return { along, aside: add(from, along, -1) };
}

// Two headings at right angles to a heading and to each other. Any direction that is not nearly the same as the heading
// can serve to find them.
function sidesOf(heading: SpacePoint): [SpacePoint, SpacePoint] {
  const other = Math.abs(heading.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
  const across = toLengthOne(crossProduct(heading, other));
  return [across, crossProduct(heading, across)];
}

function crossProduct(a: SpacePoint, b: SpacePoint): SpacePoint {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

export function dotProduct(a: SpacePoint, b: SpacePoint): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function lengthOf(point: SpacePoint): number {
  return Math.sqrt(dotProduct(point, point));
}

function toLengthOne(point: SpacePoint): SpacePoint {
  return scale(point, 1 / (lengthOf(point) || 1));
}

function scale({ x, y, z }: SpacePoint, by: number): SpacePoint {
  return { x: x * by, y: y * by, z: z * by };
}

// The first point moved this many times the second one.
function add(a: SpacePoint, b: SpacePoint, times: number): SpacePoint {
  return { x: a.x + b.x * times, y: a.y + b.y * times, z: a.z + b.z * times };
}
