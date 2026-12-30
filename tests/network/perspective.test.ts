import { describe, expect, it } from "vitest";
import { distanceBetween } from "../../src/lib/network/network-math";
import { eyeOn, intoSpace, ontoScreen } from "../../src/lib/network/perspective";
import { testSettings } from "./test-settings";

// The middle of this screen is at 100, 500. The reach is 100, so the viewer is 200 pixels away.
const eye = eyeOn({ width: 200, height: 1000 }, testSettings);

describe("ontoScreen", () => {
  it("leaves things of the usual size where they are", () => {
    expect(ontoScreen({ x: 130, y: 460, z: 0 }, eye)).toMatchObject({ x: 130, y: 460 });
  });

  it("moves near things away from the middle of the screen and far ones towards it", () => {
    expect(ontoScreen({ x: 130, y: 500, z: 100 }, eye).x).toBeCloseTo(160);
    expect(ontoScreen({ x: 130, y: 500, z: -200 }, eye).x).toBeCloseTo(115);
  });

  it("makes a branch that points at the viewer look shorter than one that lies across", () => {
    const from = { x: 130, y: 460, z: 0 };
    const seen = ontoScreen(from, eye);
    const across = distanceBetween(seen, ontoScreen({ ...from, x: 170 }, eye));
    const towards = distanceBetween(seen, ontoScreen({ ...from, z: 40 }, eye));
    expect(towards).toBeLessThan(0.5 * across);
  });

  it("gives a greater depth to nearer things, and stays in range even behind the viewer", () => {
    const depths = [-1000, -150, 0, 50, 100, 500].map((z) => ontoScreen({ x: 0, y: 0, z }, eye).depth);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
    expect(depths[0]).toBe(0);
    expect(depths.at(-1)).toBe(1);
  });
});

describe("intoSpace", () => {
  it("finds the place that is seen at a point and a depth", () => {
    for (const depth of [0, 0.3, 0.8, 1]) {
      const seen = ontoScreen(intoSpace({ x: 40, y: 700, depth }, eye), eye);
      expect(seen.x).toBeCloseTo(40);
      expect(seen.y).toBeCloseTo(700);
      expect(seen.depth).toBeCloseTo(depth);
    }
  });
});
