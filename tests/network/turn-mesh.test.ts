import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { lookAtDepth } from "../../src/lib/network/look-at-depth";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { MeshNode } from "../../src/lib/network/network-types";
import { reachOn } from "../../src/lib/network/on-screen";
import { eyeOn } from "../../src/lib/network/perspective";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { turnMesh } from "../../src/lib/network/turn-mesh";
import { turnedTo } from "./test-settings";

const area = { width: 1440, height: 790 };
const [eye, reach] = [eyeOn(area, networkSettings), reachOn(area, networkSettings)];
const mesh = buildMesh(area, networkSettings, seededRandom(4));

// Every branch turned by an angle, the other way than the one before it.
const turnedBy = (angle: number) => turnMesh(mesh, mesh.branches.map((_, index) => turnedTo(index % 2 === 0 ? angle : -angle)), eye, reach);
const still = turnedBy(0);

// How near the first node of every branch on the line is to the viewer.
const firstDepths = (nodes: MeshNode[]) => mesh.links.filter(({ from, level }) => level === 1 && nodes[from]!.level === 0).map(({ to }) => nodes[to]!.depth);

describe("turnMesh", () => {
  it("keeps the centre line in its place, whatever the angle", () => {
    for (const angle of [1, 3, 5]) expect(turnedBy(angle).slice(0, mesh.line.length)).toEqual(still.slice(0, mesh.line.length));
  });

  it("brings every branch back to where it was after a full turn", () => {
    turnedBy(2 * Math.PI).forEach((node, index) => {
      expect(node.x).toBeCloseTo(still[index]!.x);
      expect(node.y).toBeCloseTo(still[index]!.y);
      expect(node.depth).toBeCloseTo(still[index]!.depth);
    });
  });

  it("swings every branch towards the viewer and away again, and some always come while others go", () => {
    const turn = Array.from({ length: 13 }, (_, step) => firstDepths(turnedBy((step * Math.PI) / 6)));
    for (const branch of turn[0]!.keys()) {
      const depths = turn.map((moment) => moment[branch]!);
      expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(0.01);
    }
    turn.slice(1).forEach((moment, index) => {
      const coming = moment.filter((depth, branch) => depth > turn[index]![branch]!).length;
      expect(coming).toBeGreaterThan(0.25 * moment.length);
      expect(coming).toBeLessThan(0.75 * moment.length);
    });
  });

  it("turns each branch by its own angle and leaves the others where they are", () => {
    const turned = turnMesh(mesh, mesh.branches.map((_, index) => turnedTo(index === 3 ? 1 : 0)), eye, reach);
    const start = mesh.line.length + mesh.branches.slice(0, 3).flatMap(({ growths }) => growths).length;
    const end = start + mesh.branches[3]!.growths.length;
    turned.forEach((node, index) => expect(Math.hypot(node.x - still[index]!.x, node.y - still[index]!.y) > 0.01).toBe(index >= start && index < end));
  });

  it("bends a branch whose tip comes later: the further out a node is, the less it has turned", () => {
    const joints = mesh.branches.flatMap(({ growths }) => growths.map(({ to }) => to));
    const bent = turnMesh(mesh, mesh.branches.map(() => ({ angle: 1, speed: 0, tipAngle: 0 })), eye, reach).slice(mesh.line.length);
    joints.forEach(({ out }, index) => {
      const turned = turnMesh(mesh, mesh.branches.map(() => turnedTo(1 - Math.min(1, out / reach))), eye, reach)[mesh.line.length + index]!;
      expect(bent[index]!.x).toBeCloseTo(turned.x);
      expect(bent[index]!.y).toBeCloseTo(turned.y);
    });
  });

  it("moves without jumps", () => {
    const [before, after] = [turnedBy(1), turnedBy(1 + (2 * Math.PI * networkSettings.turnSpeed) / 60)];
    before.forEach((node, index) => expect(Math.hypot(after[index]!.x - node.x, after[index]!.y - node.y)).toBeLessThan(3));
  });

  it("counts how far out a node is from 0 on the line, more for near branches than for far ones", () => {
    for (const { level, out } of still) expect(out === 0).toBe(level === 0);
    mesh.branches.flatMap(({ growths }) => growths).forEach(({ to }, index) => {
      const { depth, out } = still[mesh.line.length + index]!;
      expect(out > to.out).toBe(lookAtDepth(depth, networkSettings).size > 1);
    });
  });
});
