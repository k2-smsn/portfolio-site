import { describe, expect, it } from "vitest";
import { labelSide } from "../../src/lib/graph/graph-math";
import { nearestPoint } from "../../src/lib/graph/nearest-point";

describe("labelSide", () => {
  it("puts the label on the side the node points to", () => {
    expect(labelSide(0)).toBe("right");
    expect(labelSide(Math.PI)).toBe("left");
    expect(labelSide(Math.PI / 2)).toBe("bottom");
    expect(labelSide(-Math.PI / 2)).toBe("top");
    expect(labelSide(0.6)).toBe("right");
  });
});

describe("nearestPoint", () => {
  const points = [{ x: 0, y: 0 }, { x: 100, y: 0 }];

  it("picks the closest point with a strength that falls with distance", () => {
    expect(nearestPoint(points, { x: 80, y: 0 }, 100)).toEqual({ point: { x: 100, y: 0 }, strength: 0.8 });
  });

  it("gives null when every point is out of reach or there are none", () => {
    expect(nearestPoint(points, { x: 500, y: 500 }, 100)).toBeNull();
    expect(nearestPoint([], { x: 0, y: 0 }, 100)).toBeNull();
  });
});
