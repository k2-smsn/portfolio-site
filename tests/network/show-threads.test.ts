import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { networkSettings } from "../../src/lib/network/network-settings";
import { reachOn } from "../../src/lib/network/on-screen";
import { eyeOn, ontoScreen } from "../../src/lib/network/perspective";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { showThreads } from "../../src/lib/network/show-threads";
import { turnMesh } from "../../src/lib/network/turn-mesh";
import { nodeAt, turnedTo } from "./test-settings";

const area = { width: 1440, height: 790 };
const [eye, reach] = [eyeOn(area, networkSettings), reachOn(area, networkSettings)];

// Two nodes this far apart in space, across the screen or away from the viewer, and the thread between them.
const across = (distance: number) => pairAt({ x: 700 + distance, y: 300, z: 0 });
const away = (distance: number) => pairAt({ x: 700, y: 300, z: -distance });
const pairAt = (other: { x: number; y: number; z: number }) => [{ x: 700, y: 300, z: 0 }, other].map((at) => ({ ...nodeAt(0, 0), ...ontoScreen(at, eye) }));
const strengthOf = (nodes: ReturnType<typeof pairAt>) => showThreads([{ from: 0, to: 1 }], nodes, eye, 100)[0]?.strength ?? 0;

describe("showThreads", () => {
  it("shows a thread fully up to half its length, then ever fainter, and not at all at its length", () => {
    expect([0, 30, 50].map((distance) => strengthOf(across(distance)))).toEqual([1, 1, 1].map((strength) => expect.closeTo(strength)));
    const fading = [55, 65, 75, 85, 95].map((distance) => strengthOf(across(distance)));
    expect(fading).toEqual([...fading].sort((a, b) => b - a));
    expect(fading[2]).toBeCloseTo(0.5);
    expect([100, 400].map((distance) => showThreads([{ from: 0, to: 1 }], across(distance), eye, 100))).toEqual([[], []]);
  });

  it("measures in space, so nodes that only look near each other are not joined", () => {
    expect(strengthOf(away(75))).toBeCloseTo(strengthOf(across(75)));
    expect(strengthOf(away(200))).toBe(0);
  });

  it("looks like the lines of the branch that is further from the centre line", () => {
    const [one, other] = across(10) as [ReturnType<typeof nodeAt>, ReturnType<typeof nodeAt>];
    for (const nodes of [[{ ...one, level: 0 }, { ...other, level: 2 }], [{ ...one, level: 2 }, { ...other, level: 1 }]]) {
      expect(showThreads([{ from: 0, to: 1 }], nodes, eye, 100)[0]).toMatchObject({ from: 0, to: 1, level: 2 });
    }
  });

  it("leaves many nodes without a thread at any moment, so the mesh stays open", () => {
    for (let seed = 0; seed < 10; seed++) {
      const mesh = buildMesh(area, networkSettings, seededRandom(seed));
      const nodes = turnMesh(mesh, mesh.branches.map((_, index) => turnedTo(index % 2 === 0 ? seed : -seed)), eye, reach);
      const joined = new Set(showThreads(mesh.threads, nodes, eye, networkSettings.threadLength * reach).flatMap(({ from, to }) => [from, to]));
      expect(joined.size).toBeGreaterThan(0.3 * nodes.length);
      expect(joined.size).toBeLessThan(0.8 * nodes.length);
    }
  });

  it("lets threads come and go gently while the branches turn past each other", () => {
    const mesh = buildMesh(area, networkSettings, seededRandom(4));
    const strengthsAt = (angle: number) => {
      const nodes = turnMesh(mesh, mesh.branches.map((_, index) => turnedTo(index % 2 === 0 ? angle : -angle)), eye, reach);
      const shown = new Map(showThreads(mesh.threads, nodes, eye, networkSettings.threadLength * reach).map(({ from, to, strength }) => [`${from} ${to}`, strength]));
      return mesh.threads.map(({ from, to }) => shown.get(`${from} ${to}`) ?? 0);
    };
    // The angle that a branch turns by in one frame at its fastest.
    const step = (2 * Math.PI * networkSettings.faceSpeed) / 60;
    const moments = Array.from({ length: Math.ceil((2 * Math.PI) / step) }, (_, frame) => strengthsAt(frame * step));
    moments.slice(1).forEach((moment, index) => moment.forEach((strength, thread) => expect(Math.abs(strength - moments[index]![thread]!)).toBeLessThan(0.15)));
    const changing = mesh.threads.filter((_, thread) => new Set(moments.map((moment) => moment[thread]! > 0.5)).size === 2);
    expect(changing.length).toBeGreaterThan(0.2 * mesh.threads.length);
  });
});
