import { describe, expect, it } from "vitest";
import { easeLights } from "../../src/lib/network/ease-lights";

const nodes = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 300, y: 0 }];
const cursor = { x: 0, y: 0 };

describe("easeLights", () => {
  it("lights nodes slowly, and more the nearer the cursor is", () => {
    const soon = easeLights([], nodes, cursor, 100, 0.1, 0.5);
    expect(soon[0]).toBeGreaterThan(0.1);
    expect(soon[0]).toBeLessThan(0.3);
    expect(soon[1]).toBeCloseTo(soon[0]! / 2);
    expect(soon[2]).toBe(0);
  });

  it("gets to the full light in the end and never past it", () => {
    const late = easeLights([], nodes, cursor, 100, 60, 0.5);
    expect(late[0]).toBeCloseTo(1);
    expect(late[1]).toBeCloseTo(0.5);
    expect(Math.max(...late)).toBeLessThanOrEqual(1);
  });

  it("goes out slowly when the cursor is gone", () => {
    const [light] = easeLights([1, 0, 0], nodes, null, 100, 0.1, 0.5);
    expect(light).toBeGreaterThan(0.7);
    expect(light).toBeLessThan(0.9);
    expect(easeLights([1, 0, 0], nodes, null, 100, 60, 0.5)[0]).toBeCloseTo(0);
  });

  it("is as slow at every frame rate", () => {
    const once = easeLights([0.2, 0.9, 0.4], nodes, cursor, 100, 0.2, 0.5);
    const twice = easeLights(easeLights([0.2, 0.9, 0.4], nodes, cursor, 100, 0.1, 0.5), nodes, cursor, 100, 0.1, 0.5);
    twice.forEach((light, index) => expect(light).toBeCloseTo(once[index]!));
  });
});
