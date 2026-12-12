import { describe, expect, it } from "vitest";
import type { NetworkNode } from "../../src/lib/network/network-types";
import { stepNodes } from "../../src/lib/network/step-nodes";
import { bandSettings, edgeSettings, testSettings } from "./test-settings";

const area = { width: 1000, height: 1000 };
const node = (fields: Partial<NetworkNode>): NetworkNode => ({ x: 500, y: 500, vx: 0, vy: 0, ...fields });

describe("stepNodes", () => {
  it("moves a node by its velocity", () => {
    const [moved] = stepNodes([node({ vx: 10, vy: -5 })], area, testSettings, 1);
    expect(moved).toMatchObject({ x: 510, y: 495 });
  });

  it("turns a node back at the inset from an edge, so it stays in view", () => {
    const [right] = stepNodes([node({ x: 975, vx: 10 })], area, edgeSettings, 1);
    const [top] = stepNodes([node({ y: 25, vy: -10 })], area, edgeSettings, 1);
    expect(right).toMatchObject({ x: 980, vx: -10 });
    expect(top).toMatchObject({ y: 20, vy: 10 });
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
