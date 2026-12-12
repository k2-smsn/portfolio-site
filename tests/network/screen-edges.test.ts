import { describe, expect, it } from "vitest";
import { bounceOffEdges, edgeInset, fitFloat, keepInside, placeDown } from "../../src/lib/network/screen-edges";
import { bandSettings, edgeSettings } from "./test-settings";

const area = { width: 1000, height: 600 };
const node = (fields: Partial<{ x: number; y: number; vx: number; vy: number }>) => ({ x: 500, y: 300, vx: 0, vy: 0, ...fields });

describe("edgeInset", () => {
  it("is the setting when the sides have room", () => {
    expect(edgeInset(area, { left: 250, right: 750 }, edgeSettings)).toBe(20);
  });

  it("shrinks on a narrow side or a short screen, so nodes still have room", () => {
    const settings = { ...bandSettings, edgeInset: 48 };
    expect(edgeInset(area, { left: 50, right: 950 }, settings)).toBe(20);
    expect(edgeInset({ width: 1000, height: 100 }, { left: 250, right: 750 }, settings)).toBe(25);
  });
});

describe("fitFloat", () => {
  it("keeps the float asked for when the inset has room for it and the glow", () => {
    expect(fitFloat(10, area, edgeSettings, 8)).toBe(10);
  });

  it("shrinks the float to the inset less the glow radius", () => {
    expect(fitFloat(40, area, edgeSettings, 8)).toBe(12);
    expect(fitFloat(40, area, edgeSettings, 30)).toBe(0);
  });
});

describe("placeDown", () => {
  it("spreads the shares from the top inset to the bottom inset", () => {
    expect(placeDown(0, area, 20)).toBe(20);
    expect(placeDown(0.5, area, 20)).toBe(300);
    expect(placeDown(1, area, 20)).toBe(580);
  });
});

describe("keepInside", () => {
  it("moves a node outside the inset to the nearest spot inside it", () => {
    expect(keepInside(node({ x: -5, y: 700 }), area, 20)).toMatchObject({ x: 20, y: 580 });
  });

  it("leaves a node inside the inset alone", () => {
    expect(keepInside(node({}), area, 20)).toEqual(node({}));
  });
});

describe("bounceOffEdges", () => {
  it("sets a node past the inset back on it, heading into the screen", () => {
    expect(bounceOffEdges(node({ x: 10, vx: -4 }), area, 20)).toMatchObject({ x: 20, vx: 4 });
    expect(bounceOffEdges(node({ y: 590, vy: 4 }), area, 20)).toMatchObject({ y: 580, vy: -4 });
  });

  it("leaves a node inside the inset alone", () => {
    expect(bounceOffEdges(node({ vx: 3, vy: -2 }), area, 20)).toEqual(node({ vx: 3, vy: -2 }));
  });
});
