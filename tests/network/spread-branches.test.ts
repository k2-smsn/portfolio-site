import { describe, expect, it } from "vitest";
import { growBranches, type Branch, type Joint } from "../../src/lib/network/grow-branches";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { MeshLink } from "../../src/lib/network/network-types";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { angleBetween, distanceInSpace } from "../../src/lib/network/space-math";
import { spreadBranches } from "../../src/lib/network/spread-branches";
import { distanceBetweenPaths, pathsOf } from "../../src/lib/network/turn-paths";

// A straight line to the right through space, and what grows from it on many visits, before and after it is spread out.
const REACH = 100;
const ROOM = networkSettings.nodeRoom * REACH;
const line: Joint[] = Array.from({ length: 20 }, (_, index) => ({ at: { x: index * 45, y: 0, z: 0 }, level: 0, thickness: 1, out: 0, scale: 1 }));
const visits = Array.from({ length: 12 }, (_, seed) => {
  const grown = growBranches(line, REACH, networkSettings, seededRandom(seed));
  return { grown, spread: spreadBranches(line, grown, linksOf(grown), ROOM) };
});

function linksOf(branches: Branch[]): MeshLink[] {
  const growths = branches.flatMap((branch) => branch.growths);
  const joints = [...line, ...growths.map(({ to }) => to)];
  return growths.map(({ from, to }) => ({ from: joints.indexOf(from), to: joints.indexOf(to), level: to.level, strength: 1 }));
}

const growthsOf = (branches: Branch[]) => branches.flatMap(({ growths }) => growths);
const lengthsOf = (branches: Branch[]) => growthsOf(branches).map(({ from, to }) => distanceInSpace(from.at, to.at));

// How near the nearest other joint comes to each joint while the branches turn.
function gapsOf(branches: Branch[]): number[] {
  const paths = pathsOf(line, branches);
  return paths.slice(line.length).map((path) => Math.min(...paths.filter((other) => other !== path).map((other) => distanceBetweenPaths(path, other))));
}

const shareBelow = (numbers: number[], limit: number) => numbers.filter((number) => number < limit).length / numbers.length;

describe("spreadBranches", () => {
  it("leaves hardly any joints close together, although many are when they have just grown", () => {
    const [before, after] = [visits.flatMap(({ grown }) => gapsOf(grown)), visits.flatMap(({ spread }) => gapsOf(spread))];
    expect(shareBelow(before, ROOM / 2)).toBeGreaterThan(0.2);
    expect(shareBelow(after, ROOM / 2)).toBeLessThan(0.05);
  });

  it("keeps the pieces of the branches about as long as they grew", () => {
    for (const { grown, spread } of visits) {
      const before = lengthsOf(grown);
      const changes = lengthsOf(spread).map((length, index) => Math.abs(length - before[index]!) / before[index]!);
      expect(shareBelow(changes, 0.35)).toBeGreaterThan(0.85);
    }
  });

  it("leaves every joint on the side of the line where it grew, and never on the line", () => {
    for (const { grown, spread } of visits) {
      spread.forEach(({ foot, heading, growths }, index) => {
        growths.forEach(({ to }, place) => {
          expect(angleBetween(grown[index]!.growths[place]!.to.at, to.at, foot, heading)).toBeCloseTo(0);
          expect(Math.hypot(to.at.y, to.at.z)).toBeGreaterThanOrEqual(ROOM / 2 - 1e-9);
        });
      });
    }
  });

  it("keeps the line, and the order and the joins of all pieces", () => {
    for (const { grown, spread } of visits) {
      expect(linksOf(spread)).toEqual(linksOf(grown));
      expect(spread.map(({ foot }) => foot)).toEqual(grown.map(({ foot }) => foot));
    }
  });

  it("counts again how far out each joint is and where the middle of each branch is", () => {
    for (const { spread } of visits) {
      for (const { from, to } of growthsOf(spread)) expect(to.out).toBeCloseTo(from.out + distanceInSpace(from.at, to.at));
      for (const { middle, growths } of spread) expect(middle.x).toBeCloseTo(growths.reduce((sum, { to }) => sum + to.at.x, 0) / growths.length);
    }
  });

  it("settles, so that spreading out once more changes little", () => {
    const { spread } = visits[0]!;
    const again = growthsOf(spreadBranches(line, spread, linksOf(spread), ROOM));
    const moves = growthsOf(spread).map(({ to }, index) => distanceInSpace(to.at, again[index]!.to.at));
    expect(shareBelow(moves, ROOM / 3)).toBeGreaterThan(0.9);
  });
});
