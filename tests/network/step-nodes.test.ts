import { describe, expect, it } from "vitest";
import type { NetworkNode } from "../../src/lib/network/network-types";
import { stepNodes } from "../../src/lib/network/step-nodes";
import { bandSettings, testSettings } from "./test-settings";

const area = { width: 1000, height: 1000 };
const node = (fields: Partial<NetworkNode>): NetworkNode => ({ x: 500, y: 500, vx: 0, vy: 0, ...fields });

describe("stepNodes", () => {
  it("moves a node by its velocity", () => {
    const [moved] = stepNodes([node({ vx: 10, vy: -5 })], area, testSettings, 1);
    expect(moved).toMatchObject({ x: 510, y: 495 });
  });

  it("wraps a node that leaves one edge to the other side", () => {
    const [moved] = stepNodes([node({ x: 1015, vx: 10 })], area, testSettings, 1);
    expect(moved!.x).toBe(-15);
  });

  it("eases a pushed node back towards cruising speed", () => {
    const [moved] = stepNodes([node({ vx: 60 })], area, testSettings, 1);
    expect(moved!.vx).toBeCloseTo(20 + 40 * Math.exp(-1));
  });

  it("pushes a node inside the band back towards the nearer side", () => {
    const [left] = stepNodes([node({ x: 400, vx: 5 })], area, bandSettings, 1);
    const [right] = stepNodes([node({ x: 600, vx: -5 })], area, bandSettings, 1);
    expect(left!.vx).toBe(-5);
    expect(right!.vx).toBe(5);
  });

  it("leaves nodes on the sides alone", () => {
    const [moved] = stepNodes([node({ x: 200, vx: 5 })], area, bandSettings, 1);
    expect(moved!.vx).toBe(5);
  });
});
