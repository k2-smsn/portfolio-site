import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { distanceBetween, distanceToLine, doCross, pointFrom } from "../../src/lib/network/network-math";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { Area, Mesh, NetworkSettings, Point } from "../../src/lib/network/network-types";
import { reachOn } from "../../src/lib/network/on-screen";
import { pullMesh } from "../../src/lib/network/pull-mesh";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { nodeAt, testSettings } from "./test-settings";

// A centre line straight down, with a node joined to it on the right, and one far away that is joined to nothing.
const LINE = 1;
const NODE = 3;
const net: Mesh = {
  nodes: [nodeAt(0, 0), nodeAt(0, 50), nodeAt(0, 100), { ...nodeAt(30, 50), level: 1 }, { ...nodeAt(300, 50), level: 2 }],
  links: [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3]].map(([from, to]) => ({ from: from!, to: to!, level: 0 })),
};
const cursor = { x: 70, y: 50 };
const limit = testSettings.pullLength * 100;

// The offsets after each frame, starting from the ones given.
function framesOf(start: Point[], at: Point | null, seconds: number, frameRate = 60): Point[][] {
  const frames = [start];
  for (let frame = 0; frame < seconds * frameRate; frame++) frames.push(pullMesh(frames.at(-1)!, net, at, 100, 1 / frameRate, testSettings));
  return frames.slice(1);
}

describe("pullMesh", () => {
  it("draws the nodes to the cursor, and they drag the centre line along", () => {
    const end = framesOf([], cursor, 10).at(-1)!;
    expect(end[NODE]!.x).toBeGreaterThan(5);
    expect(end[LINE]!.x).toBeGreaterThan(2);
    expect(end[LINE]!.x).toBeLessThan(end[NODE]!.x);
    expect(end[LINE]!.y).toBeCloseTo(0);
  });

  it("leaves the line where it is when no node is joined to it", () => {
    const loose = pullMesh([], { ...net, links: [] }, cursor, 100, 1, testSettings);
    expect(loose[NODE]!.x).toBeGreaterThan(5);
    expect(loose[LINE]!.x).toBe(0);
  });

  it("moves the nodes first and the line after them", () => {
    const frames = framesOf([], cursor, 10);
    const shareAt = (frame: number, node: number) => frames[frame]![node]!.x / frames.at(-1)![node]!.x;
    for (const frame of [2, 6, 12, 30]) expect(shareAt(frame, LINE)).toBeLessThan(0.9 * shareAt(frame, NODE));
  });

  it("never bounces: it goes out without turning back, stays within the pull length, and comes home the same way", () => {
    const out = framesOf([], cursor, 5);
    const home = framesOf(out.at(-1)!, null, 20);
    for (const node of [LINE, NODE]) {
      out.slice(1).forEach((offsets, index) => expect(offsets[node]!.x).toBeGreaterThanOrEqual(out[index]![node]!.x - 1e-9));
      home.slice(1).forEach((offsets, index) => expect(offsets[node]!.x).toBeLessThanOrEqual(home[index]![node]!.x + 1e-9));
      expect(out.at(-1)![node]!.x).toBeLessThan(limit);
      expect(Math.min(...home.map((offsets) => offsets[node]!.x))).toBeGreaterThanOrEqual(0);
      expect(home.at(-1)![node]!.x).toBeCloseTo(0, 1);
    }
  });

  it("is about as slow at every frame rate", () => {
    const [slow, fast] = [30, 120].map((frameRate) => framesOf([], cursor, 0.5, frameRate).at(-1)!);
    for (const node of [LINE, NODE]) expect(Math.abs(slow![node]!.x - fast![node]!.x)).toBeLessThan(0.1 * fast![node]!.x);
  });

  it("stays within its bounds after a long pause, such as a hidden tab", () => {
    for (const { x, y } of pullMesh([], net, cursor, 100, 3600, testSettings)) expect(distanceBetween({ x: 0, y: 0 }, { x, y })).toBeLessThan(limit);
  });

  it("starts gently at the pull distance and leaves everything in place beyond it or without a cursor", () => {
    expect(framesOf([], { x: 125, y: 50 }, 5).at(-1)![NODE]!.x).toBeLessThan(1);
    for (const at of [null, { x: 160, y: 50 }]) {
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
function pulledAt(mesh: Mesh, { turn, side, away }: Tug, reach: number, settings: NetworkSettings): Mesh {
  const at = pointFrom(mesh.nodes[turn]!, (side * Math.PI) / 2, away * reach);
  const pulls = Array.from({ length: 80 }).reduce<Point[]>((offsets) => pullMesh(offsets, mesh, at, reach, 1, settings), []);
  return { ...mesh, nodes: mesh.nodes.map((node, index) => ({ ...node, x: node.x + pulls[index]!.x, y: node.y + pulls[index]!.y })) };
}

// How far two lines reach past each other where they cross, in pixels.
function overlapOf(a: Point, b: Point, c: Point, d: Point): number {
  if (!doCross(a, b, c, d)) return 0;
  return Math.min(distanceToLine(a, c, d), distanceToLine(b, c, d), distanceToLine(c, a, b), distanceToLine(d, a, b));
}

function deepestOverlap({ nodes: ends, links }: Mesh): number {
  const overlaps = links.flatMap((one, index) =>
    links.slice(index + 1).map((other) => overlapOf(ends[one.from]!, ends[one.to]!, ends[other.from]!, ends[other.to]!)),
  );
  return overlaps.reduce((deepest, overlap) => Math.max(deepest, overlap), 0);
}

describe.each(screens)("a pulled mesh on a screen of $width by $height", (area) => {
  const reach = reachOn(area, networkSettings);
  const mesh = buildMesh(area, networkSettings, seededRandom(3));

  it("hardly folds over itself", () => {
    // A node beside the line that is joined to few others can slip across it at the furthest stretch. That looks like
    // one line passing in front of another, so it only has to be rare and small.
    const overlaps = tugs.map((tug) => deepestOverlap(pulledAt(mesh, tug, reach, networkSettings)) / reach);
    expect(overlaps.filter((overlap) => overlap > 0.03).length).toBeLessThan(0.15 * overlaps.length);
    expect(Math.max(...overlaps)).toBeLessThan(0.12);
  });

  it("keeps the ends of the centre line outside the screen, with room for the sway", () => {
    const [first, last] = [0, networkSettings.centreLine.length - 1];
    const sway = 1.1 * networkSettings.sway * reach;
    for (const tug of tugsAt(first)) expect(pulledAt(mesh, tug, reach, networkSettings).nodes[first]!.x + sway).toBeLessThan(0);
    for (const tug of tugsAt(last)) expect(pulledAt(mesh, tug, reach, networkSettings).nodes[last]!.y - sway).toBeGreaterThan(area.height);
  });
});
