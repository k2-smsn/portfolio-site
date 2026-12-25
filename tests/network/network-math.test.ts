import { describe, expect, it } from "vitest";
import { around, closeness, directionTo, distanceBetween, distanceToLine, doCross, placeBeside, pointBetween, pointFrom } from "../../src/lib/network/network-math";

describe("distanceBetween", () => {
  it("measures the straight line between two points", () => {
    expect(distanceBetween({ x: 10, y: 10 }, { x: 40, y: 50 })).toBe(50);
  });
});

describe("pointFrom", () => {
  it("goes the distance in the direction, which directionTo gives back", () => {
    const from = { x: 10, y: 10 };
    const to = pointFrom(from, 2, 5);
    expect(distanceBetween(from, to)).toBeCloseTo(5);
    expect(directionTo(from, to)).toBeCloseTo(2);
  });
});

describe("placeBeside", () => {
  it("measures how far down a way a point is, and how far beside it", () => {
    const { along, aside } = placeBeside({ x: 7, y: 40 }, { x: 10, y: 10 }, Math.PI / 2);
    expect(along).toBeCloseTo(30);
    expect(aside).toBeCloseTo(3);
  });
});

describe("distanceToLine", () => {
  it("measures to the nearest part of the line, which may be one of its ends", () => {
    expect(distanceToLine({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(3);
    expect(distanceToLine({ x: 13, y: 4 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5);
  });
});

describe("pointBetween", () => {
  it("finds the point a share of the way along", () => {
    expect(pointBetween({ x: 0, y: 0 }, { x: 100, y: 200 }, 0.25)).toEqual({ x: 25, y: 50 });
  });
});

describe("doCross", () => {
  it("tells crossing lines from those that miss or only share an end", () => {
    const [a, b, c, d] = [{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 }];
    expect(doCross(a, b, c, d)).toBe(true);
    expect(doCross(a, c, b, d)).toBe(false);
    expect(doCross(a, b, a, c)).toBe(false);
  });
});

describe("closeness", () => {
  it("falls from 1 to 0 at the reach and stays there", () => {
    expect(closeness(0, 100)).toBe(1);
    expect(closeness(25, 100)).toBe(0.75);
    expect(closeness(150, 100)).toBe(0);
  });
});

describe("around", () => {
  it("stays within its range on both sides of 0", () => {
    expect([0, 0.5, 1].map((answer) => around(3, () => answer))).toEqual([-3, 0, 3]);
  });
});
