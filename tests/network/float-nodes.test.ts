import { describe, expect, it } from "vitest";
import { floatNodes } from "../../src/lib/network/float-nodes";

const nodes = [
  { x: 100, y: 100, vx: 0, vy: 0 },
  { x: 300, y: 300, vx: 0, vy: 0 },
];

describe("floatNodes", () => {
  it("draws nodes where they are when the float distance is zero", () => {
    expect(floatNodes(nodes, 12.5, 0, 1)).toEqual(nodes);
  });

  it("keeps every node within the float distance of its spot", () => {
    for (let seconds = 0; seconds < 60; seconds += 0.7) {
      floatNodes(nodes, seconds, 10, 1).forEach((shown, index) => {
        expect(Math.abs(shown.x - nodes[index]!.x)).toBeLessThanOrEqual(10);
        expect(Math.abs(shown.y - nodes[index]!.y)).toBeLessThanOrEqual(10);
      });
    }
  });

  it("moves the nodes over time", () => {
    expect(floatNodes(nodes, 1, 10, 1)).not.toEqual(floatNodes(nodes, 2, 10, 1));
  });

  it("does not move neighbouring nodes in step", () => {
    const [first, second] = floatNodes(nodes, 3, 10, 1);
    expect(first!.x - 100).not.toBeCloseTo(second!.x - 300);
  });

  it("leaves the stored nodes untouched", () => {
    const before = structuredClone(nodes);
    floatNodes(nodes, 5, 10, 1);
    expect(nodes).toEqual(before);
  });
});
