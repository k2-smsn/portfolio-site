import { describe, expect, it } from "vitest";
import { keepApart } from "../../src/lib/network/keep-apart";
import { distanceBetween } from "../../src/lib/network/network-math";
import type { MeshNode } from "../../src/lib/network/network-types";
import { lineNodeAt, nodeAt } from "./test-settings";

const GAP = 40;
const apart = (nodes: MeshNode[]) => distanceBetween(...(keepApart(nodes, GAP) as [MeshNode, MeshNode]));

describe("keepApart", () => {
  it("leaves nodes alone that are far enough from each other", () => {
    const nodes = [nodeAt(0, 0), nodeAt(GAP, 0), lineNodeAt(0, 2 * GAP)];
    expect(keepApart(nodes, GAP)).toEqual(nodes);
  });

  it("moves two near nodes apart, both as far", () => {
    const [left, right] = keepApart([nodeAt(100, 50), nodeAt(110, 50)], GAP);
    expect(right!.x - left!.x).toBeGreaterThan(18);
    expect(100 - left!.x).toBeCloseTo(right!.x - 110);
    expect([left!.y, right!.y]).toEqual([50, 50]);
  });

  it("never moves the line, and moves a node beside it as far as two nodes move apart", () => {
    const nodes = [lineNodeAt(100, 50), nodeAt(110, 50)];
    expect(keepApart(nodes, GAP)[0]).toEqual(nodes[0]);
    expect(apart(nodes)).toBeCloseTo(apart([nodeAt(100, 50), nodeAt(110, 50)]));
  });

  it("only changes where a node is", () => {
    const nodes = [nodeAt(100, 50, 0.3), nodeAt(110, 50, 0.7)];
    keepApart(nodes, GAP).forEach(({ x, y, ...rest }, index) => expect(nodes[index]).toMatchObject(rest));
  });

  it("lets one node pass another without a jump, also right through it", () => {
    for (const aside of [0, 1, 5, 15]) {
      const ways = Array.from({ length: 401 }, (_, step) => keepApart([nodeAt(100, 50), nodeAt(step / 2, 50 + aside)], GAP)[1]!);
      const steps = ways.slice(1).map((node, index) => distanceBetween(node, ways[index]!));
      expect(Math.max(...steps)).toBeLessThan(0.5 * 2.3);
      expect(ways.every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
    }
  });
});
