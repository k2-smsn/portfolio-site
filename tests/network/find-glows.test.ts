import { describe, expect, it } from "vitest";
import { findGlows } from "../../src/lib/network/find-glows";

describe("findGlows", () => {
  it("lights only the nodes in reach, brighter the closer the cursor is", () => {
    const near = { x: 10, y: 0 };
    const nearer = { x: 0, y: 5 };
    const far = { x: 300, y: 0 };
    expect(findGlows([near, far, nearer], { x: 0, y: 0 }, 50)).toEqual([
      { at: near, strength: 0.8 },
      { at: nearer, strength: 0.9 },
    ]);
  });

  it("lights a node fully when the cursor is on it", () => {
    expect(findGlows([{ x: 7, y: 7 }], { x: 7, y: 7 }, 50)).toEqual([{ at: { x: 7, y: 7 }, strength: 1 }]);
  });

  it("lights nothing when there is no cursor", () => {
    expect(findGlows([{ x: 0, y: 0 }], null, 50)).toEqual([]);
  });
});
