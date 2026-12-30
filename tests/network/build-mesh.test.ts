import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { distanceBetween } from "../../src/lib/network/network-math";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { Area, Mesh, Point } from "../../src/lib/network/network-types";
import { onScreen, reachOn } from "../../src/lib/network/on-screen";
import { eyeOn } from "../../src/lib/network/perspective";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { turnMesh } from "../../src/lib/network/turn-mesh";
import { turnedTo } from "./test-settings";

// Every visit gets branches of its own on the same line, so what must always hold is checked on many of them, on a phone,
// a laptop, a large screen and screens of unusual shapes. Each visit is looked at after another part of a turn.
const areas: Area[] = [[390, 844], [1440, 790], [2560, 1300], [320, 900], [844, 390], [2560, 600]].map(([width, height]) => ({ width: width!, height: height! }));
const visits = areas.flatMap((area) =>
  Array.from({ length: 12 }, (_, seed) => ({ area, reach: reachOn(area, networkSettings), mesh: meshSeenOn(area, seed) })),
);

function meshSeenOn(area: Area, seed: number): Mesh {
  const grown = buildMesh(area, networkSettings, seededRandom(seed));
  return { nodes: turnMesh(grown, grown.branches.map(() => turnedTo((seed * Math.PI) / 6)), eyeOn(area, networkSettings), reachOn(area, networkSettings)), links: grown.links };
}

const lineOf = ({ nodes }: Mesh) => nodes.filter(({ level }) => level === 0);
const awayFrom = (line: Point[], point: Point) => Math.min(...line.map((turn) => distanceBetween(turn, point)));

describe("buildMesh", () => {
  it("has the same centre line on every visit, at the same shares of every screen", () => {
    for (const { area, mesh } of visits) {
      const line = lineOf(mesh);
      expect(line).toHaveLength(networkSettings.centreLine.length);
      line.forEach((node, index) => expect(distanceBetween(node, onScreen(networkSettings.centreLine[index]!, area))).toBeLessThan(1e-6));
    }
  });

  it("grows other branches on every visit", () => {
    expect(visits[0]!.mesh.nodes).not.toEqual(visits[1]!.mesh.nodes);
  });

  it("draws the whole centre line, thinner towards its end", () => {
    for (const { mesh } of visits) {
      const thicknesses = lineOf(mesh).map(({ thickness }) => thickness);
      expect(mesh.links.filter(({ level }) => level === 0)).toHaveLength(thicknesses.length - 1);
      expect(thicknesses).toEqual([...thicknesses].sort((a, b) => b - a));
      expect(thicknesses.at(-1)).toBeLessThan(thicknesses[0]!);
    }
  });

  it("starts and ends the centre line outside the screen, and keeps it clear of the bar at the top", () => {
    const tallestBar = 66;
    for (const { area, mesh } of visits.filter(({ area: { height } }) => height >= 700)) {
      const line = lineOf(mesh);
      expect(line[0]!.x).toBeLessThan(0);
      expect(line.at(-1)!.y).toBeGreaterThan(area.height);
      expect(Math.min(...line.map(({ y }) => y))).toBeGreaterThan(tallestBar);
    }
  });

  it("joins every other node to exactly one that comes before it, so all branches lead back to the line", () => {
    for (const { mesh } of visits) {
      expect(mesh.links.map(({ to }) => to).sort((a, b) => a - b)).toEqual(mesh.nodes.slice(1).map((_, index) => index + 1));
      for (const { from, to } of mesh.links) expect(from).toBeLessThan(to);
    }
  });

  it("draws each piece at the level of the branch it belongs to", () => {
    for (const { mesh } of visits) {
      for (const { from, to, level } of mesh.links) {
        expect(level).toBe(mesh.nodes[to]!.level);
        expect(level - mesh.nodes[from]!.level).toBeOneOf([0, 1]);
      }
    }
  });

  it("has branches both nearer and farther than the line they grow from", () => {
    for (const { mesh } of visits) {
      const next = new Map(mesh.links.filter(({ level }) => level === 1).map(({ from, to }) => [from, to]));
      const tipFrom = (node: number): number => (next.has(node) ? tipFrom(next.get(node)!) : node);
      const feet = [...next.keys()].filter((node) => mesh.nodes[node]!.level === 0);
      const steps = feet.map((foot) => mesh.nodes[tipFrom(foot)]!.depth - mesh.nodes[foot]!.depth);
      expect(steps).toHaveLength(networkSettings.centreLine.length - 2);
      expect(steps.filter((step) => step > 0.02).length).toBeGreaterThanOrEqual(0.2 * steps.length);
      expect(steps.filter((step) => step < -0.02).length).toBeGreaterThanOrEqual(0.2 * steps.length);
    }
  });

  it("keeps the branches around the line, and nearly all of them within one and a half reaches", () => {
    for (const { reach, mesh } of visits) {
      const away = mesh.nodes.map((node) => awayFrom(lineOf(mesh), node) / reach);
      expect(Math.max(...away)).toBeLessThan(3.5);
      expect(away.filter((distance) => distance > 1.5).length).toBeLessThan(0.1 * away.length);
    }
  });

  it("still builds a mesh for a canvas with no size", () => {
    const { nodes } = meshSeenOn({ width: 0, height: 0 }, 1);
    expect(nodes.every(({ x, y, depth }) => [x, y, depth].every(Number.isFinite))).toBe(true);
  });
});
