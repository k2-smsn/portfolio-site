import { describe, expect, it } from "vitest";
import { buildMesh, type GrownMesh } from "../../src/lib/network/build-mesh";
import type { Branch, Joint } from "../../src/lib/network/grow-branches";
import { networkSettings } from "../../src/lib/network/network-settings";
import { pickThreads } from "../../src/lib/network/pick-threads";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { distanceBetweenPaths, pathsOf } from "../../src/lib/network/turn-paths";

const { threadsPerNode } = networkSettings;
const meshes = Array.from({ length: 20 }, (_, seed) => buildMesh({ width: 1440, height: 790 }, networkSettings, seededRandom(seed)));

// The branch of every node, in the order of the mesh's list of nodes. The nodes of the line have none.
const branchesOf = ({ line, branches }: Pick<GrownMesh, "line" | "branches">) => [...line.map(() => null), ...branches.flatMap((branch) => branch.growths.map(() => branch))];

// A line to the right with a branch of one joint on each of its two middle turns. The joints are as far from the line as given.
function meshWith(radii: [number, number]): [Joint[], Branch[]] {
  const line = [0, 50, 100, 150].map((x): Joint => ({ at: { x, y: 0, z: 0 }, level: 0, thickness: 1, out: 0, scale: 1 }));
  const branches = radii.map((y, index): Branch => {
    const from = line[index + 1]!;
    const to = { at: { x: from.at.x + 10, y, z: 0 }, level: 1, thickness: 1, out: y, scale: 1 };
    return { foot: from.at, heading: { x: 1, y: 0, z: 0 }, middle: to.at, growths: [{ from, to }] };
  });
  return [line, branches];
}

describe("pickThreads", () => {
  it("never gives a node more threads than allowed", () => {
    for (const mesh of meshes) {
      const counts = branchesOf(mesh).map((_, node) => mesh.threads.filter(({ from, to }) => from === node || to === node).length);
      expect(Math.max(...counts)).toBeLessThanOrEqual(threadsPerNode);
    }
  });

  it("joins every two nodes once at most, and only nodes that no branch joins already", () => {
    for (const mesh of meshes) {
      const owners = branchesOf(mesh);
      expect(new Set(mesh.threads.map(({ from, to }) => `${from} ${to}`)).size).toBe(mesh.threads.length);
      for (const { from, to } of mesh.threads) {
        expect(from).toBeLessThan(to);
        expect(owners[to]).not.toBe(owners[from]);
        expect(owners[to]!.foot).not.toBe(mesh.line[from]?.at);
      }
    }
  });

  it("joins the branches in many places on every visit", () => {
    for (const { threads } of meshes) expect(threads.length).toBeGreaterThan(30);
  });

  it("joins nodes whose ways round the line come near each other, and not those that always stay apart", () => {
    const joins = (radii: [number, number]) => pickThreads(...meshWith(radii), 100, 9).some(({ from, to }) => from === 4 && to === 5);
    expect(joins([30, 40])).toBe(true);
    expect(joins([30, 300])).toBe(false);
  });

  it("joins only neighbours, so no other node is nearer to both nodes of a thread", () => {
    for (const { line, branches, threads } of meshes) {
      const paths = pathsOf(line, branches);
      for (const { from, to } of threads) {
        const length = distanceBetweenPaths(paths[from]!, paths[to]!);
        const farther = paths.filter((_, index) => index !== from && index !== to).map((path) => Math.max(distanceBetweenPaths(path, paths[from]!), distanceBetweenPaths(path, paths[to]!)));
        expect(Math.min(...farther)).toBeGreaterThan(length / 2);
        expect(farther.filter((distance) => distance < 0.7 * length)).toHaveLength(0);
      }
    }
  });
});
