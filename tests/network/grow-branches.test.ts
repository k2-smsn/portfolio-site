import { describe, expect, it } from "vitest";
import { growBranches, type Growth, type Joint } from "../../src/lib/network/grow-branches";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { NetworkSettings, SpacePoint } from "../../src/lib/network/network-types";
import { seededRandom } from "../../src/lib/network/seeded-random";

// A straight line to the right through space, and what grows from it on many visits.
const line: Joint[] = Array.from({ length: 22 }, (_, index) => ({ at: { x: index * 50, y: 0, z: 0 }, level: 0, thickness: 1, out: 0, scale: 1 }));
const branchesOf = (change: Partial<NetworkSettings> = {}, seed = 1) => growBranches(line, 100, { ...networkSettings, ...change }, seededRandom(seed));
const grow = (change: Partial<NetworkSettings> = {}, seed = 1) => branchesOf(change, seed).flatMap(({ growths }) => growths);
const visits = Array.from({ length: 20 }, (_, seed) => grow({}, seed));

const lengthOf = ({ from: { at: a }, to: { at: b } }: Growth) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
const firstPieces = (growths: Growth[]) => growths.filter(({ from }) => from.level === 0);
const asideOf = ({ from, to }: Growth): SpacePoint => ({ x: 0, y: to.at.y - from.at.y, z: to.at.z - from.at.z });

describe("growBranches", () => {
  it("grows a branch from every turn of the line except its ends", () => {
    for (const growths of visits) expect(firstPieces(growths).map(({ from }) => from)).toEqual(line.slice(1, -1));
  });

  it("knows where each branch leaves the line and which way the line runs there", () => {
    branchesOf().forEach(({ foot, heading, growths }, index) => {
      expect(foot).toEqual(line[index + 1]!.at);
      expect(growths[0]!.from.at).toEqual(foot);
      expect(heading).toEqual({ x: 1, y: 0, z: 0 });
    });
  });

  it("counts how far out each joint is along the branches", () => {
    for (const piece of grow()) expect(piece.to.out).toBeCloseTo(piece.from.out + lengthOf(piece));
  });

  it("grows every piece from the line or from a piece that is already there", () => {
    for (const growths of visits) {
      const standing = new Set(line);
      for (const { from, to } of growths) {
        expect(standing.has(from)).toBe(true);
        expect(standing.has(to)).toBe(false);
        standing.add(to);
      }
    }
  });

  it("leans every branch forward along the line", () => {
    const { lean, leanEdge } = networkSettings;
    for (const piece of visits.flatMap(firstPieces)) {
      const angle = Math.acos((piece.to.at.x - piece.from.at.x) / lengthOf(piece));
      expect(Math.abs(angle - lean)).toBeLessThanOrEqual(leanEdge + 1e-9);
    }
  });

  it("sends branches out on all sides of the line: up, down, towards the viewer and away", () => {
    for (const growths of visits) {
      const quarters = firstPieces(growths).map(asideOf).map(({ y, z }) => `${y > 0} ${z > 0}`);
      for (const quarter of ["true true", "true false", "false true", "false false"]) {
        expect(quarters.filter((one) => one === quarter).length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("makes branches thinner towards their tips, and forks shorter than what they fork from", () => {
    // How long the branches of a level are on average, from where they leave the one before to their tip.
    const lengthAt = (growths: Growth[], level: number) => {
      const pieces = growths.filter(({ to }) => to.level === level);
      return pieces.reduce((sum, piece) => sum + lengthOf(piece), 0) / pieces.filter(({ from }) => from.level < level).length;
    };
    for (const growths of [...visits, grow({ branchJoints: [4, 2, 1] })]) {
      for (const { from, to } of growths) expect(to.thickness).toBeLessThan(from.thickness);
      const levels = [...new Set(growths.map(({ to }) => to.level))].sort();
      expect(levels.length).toBeGreaterThan(1);
      for (const level of levels.slice(1)) expect(lengthAt(growths, level)).toBeLessThan(lengthAt(growths, level - 1));
    }
  });

  it("forks at every joint but the last when it is certain to, and nowhere when it never does", () => {
    const branchJoints = [3, 2, 1];
    // Each branch has 3 joints and 2 forks. Each fork has 2 joints and 1 twig.
    expect(grow({ branchJoints, forkChance: 1 })).toHaveLength(20 * (3 + 2 * (2 + 1)));
    expect(grow({ branchJoints, forkChance: 0 })).toHaveLength(20 * 3);
  });

  it("grows a whole branch larger where the scale of the line is larger", () => {
    const large = growBranches(line.map((joint) => ({ ...joint, scale: 2 })), 100, networkSettings, seededRandom(1))[0]!.growths;
    large.forEach((piece, index) => {
      expect(lengthOf(piece)).toBeCloseTo(2 * lengthOf(grow()[index]!));
      expect(piece.to.scale).toBe(2);
    });
  });
});
