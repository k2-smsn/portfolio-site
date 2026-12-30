import { describe, expect, it } from "vitest";
import { around, bell, closeness, easedShare, directionTo, distanceBetween, placeBeside, pointBetween, pointFrom } from "../../src/lib/network/network-math";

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

describe("pointBetween", () => {
  it("finds the point a share of the way along", () => {
    expect(pointBetween({ x: 0, y: 0 }, { x: 100, y: 200 }, 0.25)).toEqual({ x: 25, y: 50 });
  });
});

describe("closeness", () => {
  it("falls from 1 to 0 at the reach and stays there", () => {
    expect(closeness(0, 100)).toBe(1);
    expect(closeness(25, 100)).toBe(0.75);
    expect(closeness(150, 100)).toBe(0);
  });
});

describe("bell", () => {
  it("falls from 1 to 0 at the reach, softly at both ends", () => {
    expect([0, 100, 150].map((distance) => bell(distance, 100))).toEqual([1, 0, 0]);
    expect(bell(5, 100)).toBeGreaterThan(0.99);
    expect(bell(95, 100)).toBeLessThan(0.01);
  });
});

describe("easedShare", () => {
  it("gets about two thirds of the way in its time, and as far in one long step as in two short ones", () => {
    expect(easedShare(0, 2)).toBe(0);
    expect(easedShare(2, 2)).toBeCloseTo(0.63);
    expect(1 - (1 - easedShare(0.5, 2)) ** 2).toBeCloseTo(easedShare(1, 2));
  });
});

describe("around", () => {
  it("stays within its range on both sides of 0", () => {
    expect([0, 0.5, 1].map((answer) => around(3, () => answer))).toEqual([-3, 0, 3]);
  });
});
