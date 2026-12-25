import { describe, expect, it } from "vitest";
import { fitMesh } from "../../src/lib/network/fit-mesh";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { stretchMesh } from "../../src/lib/network/stretch-mesh";
import { testSettings } from "./test-settings";

const area = { width: 200, height: 1000 };
const built = fitMesh(null, area, testSettings, seededRandom(1));

describe("fitMesh", () => {
  it("keeps the mesh when the screen changes a little", () => {
    expect(fitMesh(built, { width: 200, height: 900 }, testSettings, seededRandom(2))).toBe(built);
  });

  it("builds a new mesh when the screen changes a lot", () => {
    const fitted = fitMesh(built, { width: 400, height: 1000 }, testSettings, seededRandom(2));
    expect(fitted).not.toBe(built);
    expect(fitted.area.width).toBe(400);
  });
});

describe("stretchMesh", () => {
  it("moves every node in proportion to the resized screen", () => {
    stretchMesh(built, { width: 180, height: 1100 }).forEach((node, index) => {
      expect(node.x).toBeCloseTo(built.mesh.nodes[index]!.x * 0.9);
      expect(node.y).toBeCloseTo(built.mesh.nodes[index]!.y * 1.1);
    });
  });

  it("does not stretch a mesh built for a canvas with no size", () => {
    const empty = fitMesh(null, { width: 0, height: 0 }, testSettings, seededRandom(1));
    expect(stretchMesh(empty, area).every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
  });
});
