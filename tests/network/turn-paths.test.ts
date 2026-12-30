import { describe, expect, it } from "vitest";
import type { Branch, Joint } from "../../src/lib/network/grow-branches";
import type { SpacePoint } from "../../src/lib/network/network-types";
import { distanceInSpace, turnAround } from "../../src/lib/network/space-math";
import { distanceBetweenPaths, pathsOf } from "../../src/lib/network/turn-paths";

const RIGHT: SpacePoint = { x: 1, y: 0, z: 0 };
const jointAt = (at: SpacePoint, level: number): Joint => ({ at, level, thickness: 1, out: 0, scale: 1 });
const line = [0, 50, 100, 150].map((x) => jointAt({ x, y: 0, z: 0 }, 0));
const branchAt = (from: Joint, at: SpacePoint): Branch => ({ foot: from.at, heading: RIGHT, middle: at, growths: [{ from, to: jointAt(at, 1) }] });
const branches = [branchAt(line[1]!, { x: 60, y: 30, z: 0 }), branchAt(line[2]!, { x: 90, y: 0, z: -45 })];

describe("pathsOf", () => {
  it("gives every joint of the line a circle without a size, and every other joint the one that it turns on", () => {
    const paths = pathsOf(line, branches);
    expect(paths.slice(0, 4).map(({ centre, radius }) => [centre.x, radius])).toEqual([[0, 0], [50, 0], [100, 0], [150, 0]]);
    expect(paths.slice(4).map(({ centre, radius }) => [centre.x, radius])).toEqual([[60, 30], [90, 45]]);
    expect(paths.map(({ branch }) => branch)).toEqual([null, null, null, null, ...branches]);
  });
});

describe("distanceBetweenPaths", () => {
  it("is how near two joints come when their branches turn all the way round", () => {
    const [one, other] = branches as [Branch, Branch];
    const turned = Array.from({ length: 360 }, (_, degree) => turnAround(other.middle, other.foot, RIGHT, (degree * Math.PI) / 180));
    const nearest = Math.min(...turned.map((at) => distanceInSpace(one.middle, at)));
    const paths = pathsOf(line, branches);
    expect(distanceBetweenPaths(paths[4]!, paths[5]!)).toBeCloseTo(nearest, 2);
  });
});
