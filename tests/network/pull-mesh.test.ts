import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { lookAtDepth } from "../../src/lib/network/look-at-depth";
import { distanceBetween, pointFrom } from "../../src/lib/network/network-math";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { Area, Mesh, MeshNode, Point } from "../../src/lib/network/network-types";
import { reachOn } from "../../src/lib/network/on-screen";
import { eyeOn } from "../../src/lib/network/perspective";
import { pullMesh } from "../../src/lib/network/pull-mesh";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { turnMesh } from "../../src/lib/network/turn-mesh";
import { lineNodeAt, nodeAt, testSettings, turnedTo } from "./test-settings";

// A centre line straight down, a branch of two nodes that leaves it to the right, and a node far away that is joined to
// nothing.
const LINE = 1;
const INNER = 3;
const TIP = 4;
const net: Mesh = {
  nodes: [lineNodeAt(0, 0), lineNodeAt(0, 50), lineNodeAt(0, 100), { ...nodeAt(30, 50), out: 30 }, { ...nodeAt(60, 50), out: 60 }, nodeAt(400, 50)],
  links: [[0, 1], [1, 2], [1, 3], [3, 4]].map(([from, to]) => ({ from: from!, to: to!, level: 0, strength: 1 })),
};
const cursor = { x: 80, y: 90 };
const limitOf = (node: number) => testSettings.pullLength * net.nodes[node]!.out;
const sizeOf = ({ x, y }: Point) => Math.hypot(x, y);

// The offsets after each frame, starting from the ones given.
function framesOf(start: Point[], at: Point | null, seconds: number, frameRate = 60): Point[][] {
  const frames = [start];
  for (let frame = 0; frame < seconds * frameRate; frame++) frames.push(pullMesh(frames.at(-1)!, net, at, 100, 1 / frameRate, testSettings));
  return frames.slice(1);
}

describe("pullMesh", () => {
  it("draws the branch to the cursor, the tip the furthest, and the centre line less far", () => {
    const frames = framesOf([], cursor, 10);
    const end = frames.at(-1)!;
    expect(end[TIP]!.x).toBeGreaterThan(0);
    expect(end[TIP]!.y).toBeGreaterThan(5);
    expect(sizeOf(end[INNER]!)).toBeGreaterThan(2);
    expect(sizeOf(end[INNER]!)).toBeLessThan(sizeOf(end[TIP]!));
    for (const node of [LINE - 1, LINE, LINE + 1]) {
      expect(end[node]!.x).toBeGreaterThan(0);
      expect(sizeOf(end[node]!)).toBeLessThan(0.4 * sizeOf(end[TIP]!));
    }
  });

  it("draws the centre line itself as well, even where it has no branch, and never past its own limit", () => {
    const bare = { ...net, links: net.links.slice(0, 2) };
    const pulledBy = (linePull: number) =>
      Array.from({ length: 600 }).reduce<Point[]>((offsets) => pullMesh(offsets, bare, { x: 40, y: 50 }, 100, 1 / 60, { ...testSettings, linePull }), []);
    expect(pulledBy(0.2)[LINE]!.x).toBeGreaterThan(2);
    expect(sizeOf(pulledBy(0.2)[LINE]!)).toBeLessThan(20);
    expect(sizeOf(pulledBy(0)[LINE]!)).toBe(0);
  });

  it("moves the centre line less the stronger it holds on", () => {
    const [loose, firm] = [0.5, 5].map((lineHold) =>
      Array.from({ length: 600 }).reduce<Point[]>((offsets) => pullMesh(offsets, net, cursor, 100, 1 / 60, { ...testSettings, lineHold }), []),
    );
    expect(sizeOf(firm![LINE]!)).toBeLessThan(0.5 * sizeOf(loose![LINE]!));
  });

  it("never bounces: it goes out without turning back, stays within the pull length, and comes home the same way", () => {
    const out = framesOf([], cursor, 5);
    const home = framesOf(out.at(-1)!, null, 20);
    for (const node of [INNER, TIP]) {
      out.slice(1).forEach((offsets, index) => expect(sizeOf(offsets[node]!)).toBeGreaterThanOrEqual(sizeOf(out[index]![node]!) - 1e-9));
      home.slice(1).forEach((offsets, index) => expect(sizeOf(offsets[node]!)).toBeLessThanOrEqual(sizeOf(home[index]![node]!) + 1e-9));
      expect(sizeOf(out.at(-1)![node]!)).toBeLessThan(limitOf(TIP));
      expect(sizeOf(home.at(-1)![node]!)).toBeCloseTo(0, 1);
    }
  });

  it("is about as slow at every frame rate", () => {
    const [slow, fast] = [30, 120].map((frameRate) => framesOf([], cursor, 0.5, frameRate).at(-1)!);
    for (const node of [INNER, TIP]) expect(distanceBetween(slow![node]!, fast![node]!)).toBeLessThan(0.1 * sizeOf(fast![node]!));
  });

  it("stays within its bounds after a long pause, such as a hidden tab", () => {
    for (const offset of pullMesh([], net, cursor, 100, 3600, testSettings)) expect(sizeOf(offset)).toBeLessThan(limitOf(TIP));
  });

  it("starts gently at the pull distance and leaves everything in place beyond it or without a cursor", () => {
    expect(sizeOf(framesOf([], { x: 150, y: 50 }, 5).at(-1)![TIP]!)).toBeLessThan(2);
    for (const at of [null, { x: 200, y: 50 }]) {
      for (const { x, y } of framesOf([], at, 1).at(-1)!) expect([x, y].map(Math.abs)).toEqual([0, 0]);
    }
  });
});

const screens: Area[] = [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1440, height: 790 },
  { width: 2560, height: 1300 },
];

// A cursor on one of 4 sides of a turn of the centre line, near to it or about where it pulls the furthest. How far away
// it is counts in shares of the reach.
interface Tug {
  turn: number;
  side: number;
  away: number;
}

const tugsAt = (turn: number): Tug[] => [0, 1, 2, 3].flatMap((side) => [0.5, 1.2].map((away) => ({ turn, side, away })));
const tugs = networkSettings.centreLine.flatMap((_, turn) => (turn % 3 === 1 ? tugsAt(turn) : []));

// The mesh once it has come to rest. Long steps get there soonest.
function pulledAt(mesh: Mesh, { turn, side, away }: Tug, reach: number): Mesh {
  const at = pointFrom(mesh.nodes[turn]!, (side * Math.PI) / 2, away * reach);
  const pulls = Array.from({ length: 80 }).reduce<Point[]>((offsets) => pullMesh(offsets, mesh, at, reach, 1, networkSettings), []);
  return { ...mesh, nodes: mesh.nodes.map((node, index) => ({ ...node, x: node.x + pulls[index]!.x, y: node.y + pulls[index]!.y })) };
}

// How many times its real length a piece is pulled to at most. A piece that points at the viewer looks shorter than it is,
// so what counts is how much further out it ends than it starts.
function mostStretch({ nodes, links }: Mesh): number {
  const branches = links.filter(({ level }) => level > 0);
  return Math.max(...branches.map(({ from, to }) => distanceBetween(nodes[from]!, nodes[to]!) / realLength(nodes[from]!, nodes[to]!)));
}

function realLength(from: MeshNode, to: MeshNode): number {
  return to.out - from.out * (sizeAt(to) / sizeAt(from));
}

const sizeAt = ({ depth }: MeshNode) => lookAtDepth(depth, networkSettings).size;

describe.each(screens)("a pulled mesh on a screen of $width by $height", (area) => {
  const reach = reachOn(area, networkSettings);
  const grown = buildMesh(area, networkSettings, seededRandom(3));
  const mesh: Mesh = { nodes: turnMesh(grown, grown.branches.map(() => turnedTo(0)), eyeOn(area, networkSettings), reach), links: grown.links };
  const pulled = tugs.map((tug) => pulledAt(mesh, tug, reach));

  it("moves the centre line far enough to be seen, but not as far as the tips", () => {
    const line = networkSettings.centreLine.length;
    const furthest = (from: number, to?: number) =>
      Math.max(...pulled.flatMap(({ nodes }) => nodes.slice(from, to).map((node, index) => distanceBetween(node, mesh.nodes[from + index]!))));
    expect(furthest(0, line)).toBeGreaterThan(0.12 * reach);
    expect(furthest(0, line)).toBeLessThan(0.7 * furthest(line));
  });

  it("keeps both ends of the centre line off the screen", () => {
    const line = networkSettings.centreLine.length;
    const swings = networkSettings.lineSway * reach;
    for (const { nodes } of pulled) {
      expect(nodes[0]!.x + swings).toBeLessThan(0);
      expect(nodes[line - 1]!.y - swings).toBeGreaterThan(area.height);
    }
  });

  it("bends branches without pulling them out of shape", () => {
    // Perspective alone draws some pieces near the edge of the screen at twice their real length.
    expect(Math.max(...pulled.map(mostStretch))).toBeLessThan(1.5 * mostStretch(mesh));
  });
});
