import { describe, expect, it } from "vitest";
import { lookAtDepth } from "../../src/lib/network/look-at-depth";
import { networkStyle } from "../../src/lib/network/network-settings";

const style = { ...networkStyle, depth: { far: { size: 0.5, light: 0.5 }, near: { size: 2, light: 1.5 } } };

describe("lookAtDepth", () => {
  it("runs from the look of the farthest things to that of the nearest", () => {
    expect(lookAtDepth(0, style)).toEqual({ size: 0.5, light: 0.5 });
    expect(lookAtDepth(1, style)).toEqual({ size: 2, light: 1.5 });
  });

  it("makes sizes grow faster the nearer things are", () => {
    const [far, middle, near] = [0, 0.5, 1].map((depth) => lookAtDepth(depth, style).size) as [number, number, number];
    expect(middle).toBeCloseTo(0.8);
    expect(near - middle).toBeGreaterThan(3 * (middle - far));
  });
});
