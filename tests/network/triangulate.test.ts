import { describe, expect, it } from "vitest";
import type { Point, Triangle } from "../../src/lib/network/network-types";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { triangulate } from "../../src/lib/network/triangulate";

const areaOf = (points: Point[], [a, b, c]: Triangle) => {
  const [p, q, r] = [points[a]!, points[b]!, points[c]!];
  return Math.abs((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)) / 2;
};

describe("triangulate", () => {
  it("joins three points into one triangle", () => {
    const [triangle, ...others] = triangulate([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }]);
    expect(others).toEqual([]);
    expect([...triangle!].sort()).toEqual([0, 1, 2]);
  });

  it("fills a square with random points in it exactly once", () => {
    const random = seededRandom(3);
    const corners = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }];
    const points = [...corners, ...Array.from({ length: 60 }, () => ({ x: 1 + 98 * random(), y: 1 + 98 * random() }))];
    const triangles = triangulate(points);
    // Every point inside adds two triangles to the two that fill the empty square.
    expect(triangles).toHaveLength(2 + 2 * 60);
    expect(triangles.reduce((sum, triangle) => sum + areaOf(points, triangle), 0)).toBeCloseTo(100 * 100);
  });

  it("takes the shorter way across four points, which avoids slivers", () => {
    const triangles = triangulate([{ x: 0, y: 0 }, { x: 50, y: 10 }, { x: 100, y: 0 }, { x: 50, y: -10 }]);
    expect(triangles.every((triangle) => triangle.includes(1) && triangle.includes(3))).toBe(true);
  });
});
