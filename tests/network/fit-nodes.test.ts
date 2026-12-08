import { describe, expect, it } from "vitest";
import { fitNodes } from "../../src/lib/network/fit-nodes";
import { half, testSettings } from "./test-settings";

describe("fitNodes", () => {
  it("places nodes in proportion to the area", () => {
    const nodes = fitNodes([], { width: 1000, height: 1000 }, testSettings, half);
    expect(nodes).toHaveLength(50);
  });

  it("never goes below the minimum or above the maximum", () => {
    expect(fitNodes([], { width: 100, height: 100 }, testSettings, half)).toHaveLength(10);
    expect(fitNodes([], { width: 5000, height: 5000 }, testSettings, half)).toHaveLength(100);
  });

  it("keeps the existing nodes when the area grows", () => {
    const before = fitNodes([], { width: 1000, height: 400 }, testSettings, half);
    const after = fitNodes(before, { width: 1000, height: 1000 }, testSettings, half);
    expect(after).toHaveLength(50);
    expect(after.slice(0, before.length)).toEqual(before);
  });

  it("drops the extra nodes when the area shrinks", () => {
    const before = fitNodes([], { width: 1000, height: 1000 }, testSettings, half);
    const after = fitNodes(before, { width: 1000, height: 400 }, testSettings, half);
    expect(after).toEqual(before.slice(0, 20));
  });

  it("starts new nodes inside the area at a cruising speed", () => {
    const [node] = fitNodes([], { width: 800, height: 600 }, testSettings, half);
    expect(node).toMatchObject({ x: 400, y: 300 });
    expect(Math.hypot(node!.vx, node!.vy)).toBeCloseTo(15);
  });
});
