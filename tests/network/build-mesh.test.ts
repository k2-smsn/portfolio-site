import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { distanceBetween, distanceToLine, doCross } from "../../src/lib/network/network-math";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { Area, Mesh, Point } from "../../src/lib/network/network-types";
import { onScreen, reachOn } from "../../src/lib/network/on-screen";
import { seededRandom } from "../../src/lib/network/seeded-random";

// Every visit gets a mesh of its own around the same line, so what must always hold is checked on many of them, on a phone, a laptop and a
// large screen.
const areas: Area[] = [
  { width: 390, height: 844 },
  { width: 1440, height: 790 },
  { width: 2560, height: 1300 },
];
const visits = areas.flatMap((area) =>
  Array.from({ length: 12 }, (_, seed) => ({ area, reach: reachOn(area, networkSettings), mesh: buildMesh(area, networkSettings, seededRandom(seed)) })),
);

// Screens of other shapes, from a tall phone to a very wide window.
const shapes = [[320, 900], [600, 800], [844, 390], [1366, 650], [1920, 950], [2560, 600]].flatMap(([width, height]) => {
  const area = { width: width!, height: height! };
  return Array.from({ length: 5 }, (_, seed) => ({ area, mesh: buildMesh(area, networkSettings, seededRandom(seed)) }));
});

const lineOf = ({ nodes }: Mesh) => nodes.filter(({ level }) => level === 0);
const nearest = (point: Point, nodes: Point[]) => Math.min(...nodes.filter((node) => node !== point).map((node) => distanceBetween(node, point)));

// How far a point lies from the centre line, in shares of how far the other nodes may go.
function outwardOf(point: Point, mesh: Mesh, reach: number): number {
  const line = lineOf(mesh);
  return Math.min(...line.slice(1).map((to, index) => distanceToLine(point, line[index]!, to))) / (networkSettings.spread * reach);
}

function countCrossings({ nodes, links }: Mesh): number {
  return links.reduce((count, one, index) => {
    const crossed = links.slice(index + 1).filter((other) => doCross(nodes[one.from]!, nodes[one.to]!, nodes[other.from]!, nodes[other.to]!));
    return count + crossed.length;
  }, 0);
}

describe("buildMesh", () => {
  it("has the same centre line on every visit, at the same shares of every screen", () => {
    for (const { area, mesh } of visits) {
      expect(lineOf(mesh).map(({ x, y }) => ({ x, y }))).toEqual(networkSettings.centreLine.map((turn) => onScreen(turn, area)));
    }
  });

  it("scatters the other nodes in another way on every visit", () => {
    expect(visits[0]!.mesh.nodes).not.toEqual(visits[1]!.mesh.nodes);
  });

  it("draws the whole centre line on screens of every shape", () => {
    for (const { mesh } of [...visits, ...shapes]) {
      expect(mesh.links.filter(({ level }) => level === 0)).toHaveLength(lineOf(mesh).length - 1);
    }
  });

  it("starts and ends the centre line outside the screen, and keeps it clear of the bar at the top while it sways", () => {
    const tallestBar = 66;
    for (const { area, reach, mesh } of visits) {
      const line = lineOf(mesh);
      expect(line[0]!.x).toBeLessThan(0);
      expect(line.at(-1)!.y).toBeGreaterThan(area.height);
      expect(Math.min(...line.map(({ y }) => y)) - 1.1 * networkSettings.sway * reach).toBeGreaterThan(tallestBar);
    }
  });

  it("surrounds the centre line without holes, and goes no further than the spread", () => {
    for (const { area, reach, mesh } of visits) {
      const grid = Array.from({ length: 31 * 31 }, (_, index) => onScreen({ x: (index % 31) / 30, y: Math.floor(index / 31) / 30 }, area));
      const holes = grid.filter((point) => outwardOf(point, mesh, reach) < 0.7 && nearest(point, mesh.nodes) > 1.1 * networkSettings.farRoom * reach);
      expect(holes).toEqual([]);
      expect(Math.max(...mesh.nodes.map((node) => outwardOf(node, mesh, reach)))).toBeLessThanOrEqual(1 + networkSettings.spreadEdge);
    }
  });

  it("has nodes at every depth", () => {
    for (const { mesh } of visits) {
      const depths = mesh.nodes.map(({ depth }) => depth);
      expect(Math.min(...depths)).toBeGreaterThanOrEqual(0);
      expect(Math.min(...depths)).toBeLessThan(0.1);
      expect(Math.max(...depths)).toBeGreaterThan(0.9);
      expect(Math.max(...depths)).toBeLessThanOrEqual(1);
    }
  });

  it("crowds the nodes beside the line and gives them more room further out", () => {
    for (const { reach, mesh } of visits) {
      const scattered = mesh.nodes.filter(({ level }) => level > 0);
      const beside = scattered.filter((node) => outwardOf(node, mesh, reach) < 0.5);
      const roomOf = (nodes: Point[]) => nodes.reduce((sum, node) => sum + nearest(node, scattered), 0) / nodes.length;
      expect(roomOf(scattered.filter((node) => !beside.includes(node)))).toBeGreaterThan(1.15 * roomOf(beside));
    }
  });

  it("never puts two nodes on top of each other, or one on the line", () => {
    const { nearRoom, lineRoom, spread } = networkSettings;
    for (const { reach, mesh } of visits) {
      const scattered = mesh.nodes.filter(({ level }) => level > 0);
      expect(Math.min(...scattered.map((node) => nearest(node, mesh.nodes)))).toBeGreaterThanOrEqual(nearRoom * reach);
      expect(Math.min(...scattered.map((node) => outwardOf(node, mesh, reach)))).toBeGreaterThanOrEqual(lineRoom / spread);
    }
  });

  it("has no lines that cross", () => {
    for (const { mesh } of [...visits, ...shapes]) expect(countCrossings(mesh)).toBe(0);
  });

  it("still builds a mesh for a canvas with no size", () => {
    expect(() => buildMesh({ width: 0, height: 0 }, networkSettings, seededRandom(1))).not.toThrow();
  });
});
