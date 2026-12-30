import { describe, expect, it } from "vitest";
import type { SpacePoint } from "../../src/lib/network/network-types";
import { angleBetween, distanceInSpace, headingTo, leanFrom, middleOf, placeBeside, pointAlong, shareBeside, turnAround, turnsAround, wayBetween } from "../../src/lib/network/space-math";

const dot = (a: SpacePoint, b: SpacePoint) => a.x * b.x + a.y * b.y + a.z * b.z;
const start = { x: 1, y: 2, z: 3 };

describe("headingTo", () => {
  it("points from one place to another with a length of 1, which pointAlong follows back", () => {
    const end = { x: 3, y: 5, z: 9 };
    const heading = headingTo(start, end);
    const there = pointAlong(start, heading, 7);
    expect(dot(heading, heading)).toBeCloseTo(1);
    for (const axis of ["x", "y", "z"] as const) expect(there[axis]).toBeCloseTo(end[axis]);
  });

  it("gives a usable number for two places that are the same", () => {
    expect(headingTo(start, start)).toEqual({ x: 0, y: 0, z: 0 });
  });
});

describe("wayBetween", () => {
  it("is the way from the first place to the second", () => {
    expect(wayBetween(start, { x: 3, y: 5, z: 1 })).toEqual({ x: 2, y: 3, z: -2 });
  });
});

describe("placeBeside", () => {
  it("says how far along a line and how far out a point stands, which leads back to the point", () => {
    const heading = headingTo({ x: 0, y: 0, z: 0 }, { x: 2, y: 1, z: 0 });
    const centre = { x: 5, y: 5, z: 5 };
    const { along, radius, side } = placeBeside(start, centre, heading);
    const back = pointAlong(pointAlong(centre, heading, along), side, radius);
    expect(dot(side, heading)).toBeCloseTo(0);
    expect(radius).toBeGreaterThan(0);
    for (const axis of ["x", "y", "z"] as const) expect(back[axis]).toBeCloseTo(start[axis]);
  });
});

describe("turnAround", () => {
  const heading = { x: 1, y: 0, z: 0 };
  const centre = { x: 0, y: 10, z: 0 };

  it("turns a point around a line without moving it along the line", () => {
    const quarter = turnAround({ x: 7, y: 15, z: 0 }, centre, heading, Math.PI / 2);
    expect(quarter.x).toBeCloseTo(7);
    expect(quarter.y).toBeCloseTo(10);
    expect(Math.abs(quarter.z)).toBeCloseTo(5);
  });

  it("leaves a point on the line where it is", () => {
    const turned = turnAround({ x: 7, y: 10, z: 0 }, centre, heading, 1);
    expect([turned.x, turned.y, turned.z]).toEqual([7, 10, 0]);
  });
});

describe("turnsAround", () => {
  it("gives the circle that a point stays on while it turns", () => {
    const [heading, foot, point] = [headingTo({ x: 0, y: 0, z: 0 }, start), { x: 4, y: 0, z: 1 }, { x: 9, y: 2, z: -3 }];
    const { centre, radius } = turnsAround(point, foot, heading);
    for (const angle of [0, 1, 3, 5]) expect(distanceInSpace(centre, turnAround(point, foot, heading, angle))).toBeCloseTo(radius);
    expect(Math.abs(dot(headingTo(foot, centre), heading))).toBeCloseTo(1);
  });
});

describe("angleBetween", () => {
  const heading = headingTo({ x: 0, y: 0, z: 0 }, start);
  const [centre, from] = [{ x: 4, y: 0, z: 1 }, { x: 9, y: 2, z: -3 }];

  it("gives the angle that turnAround has to turn by, the shortest way round", () => {
    for (const angle of [-3, -1, 0, 0.5, 2]) {
      expect(angleBetween(from, turnAround(from, centre, heading, angle), centre, heading)).toBeCloseTo(angle);
    }
    expect(angleBetween(from, turnAround(from, centre, heading, 4), centre, heading)).toBeCloseTo(4 - 2 * Math.PI);
  });

  it("does not care how far along the line or away from it either point is", () => {
    const to = turnAround(from, centre, heading, 1);
    expect(angleBetween(pointAlong(from, heading, 5), pointAlong(to, heading, -8), centre, heading)).toBeCloseTo(1);
    expect(angleBetween(from, pointAlong(centre, headingTo(centre, to), 50), centre, heading)).toBeCloseTo(1);
  });
});

describe("shareBeside", () => {
  const [centre, heading] = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];

  it("is 0 along the line, 1 straight beside it and between them on the way", () => {
    expect(shareBeside({ x: -3, y: 0, z: 0 }, centre, heading)).toBe(0);
    expect(shareBeside({ x: 0, y: 0, z: 7 }, centre, heading)).toBe(1);
    expect(shareBeside({ x: 4, y: 3, z: 0 }, centre, heading)).toBeCloseTo(0.6);
  });

  it("is 0 where there is no way to go", () => {
    expect(shareBeside(centre, centre, heading)).toBe(0);
  });
});

describe("middleOf", () => {
  it("gives the point in the middle of all others", () => {
    expect(middleOf([{ x: 0, y: 0, z: 3 }, { x: 6, y: 0, z: 3 }, { x: 0, y: 9, z: 3 }])).toEqual({ x: 2, y: 3, z: 3 });
  });
});

describe("leanFrom", () => {
  const headings = [{ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, headingTo({ x: 0, y: 0, z: 0 }, start)];

  it("leans as far off the heading as asked, on every side of it", () => {
    for (const heading of headings) {
      for (const round of [0, 1, 2.5, 4]) {
        const leaning = leanFrom(heading, 0.6, round);
        expect(dot(leaning, leaning)).toBeCloseTo(1);
        expect(dot(leaning, heading)).toBeCloseTo(Math.cos(0.6));
      }
    }
  });

  it("leans to the opposite side half a turn further round", () => {
    for (const heading of headings) {
      const [one, other] = [leanFrom(heading, 0.6, 1), leanFrom(heading, 0.6, 1 + Math.PI)];
      expect(dot(one, other)).toBeCloseTo(Math.cos(1.2));
    }
  });
});
