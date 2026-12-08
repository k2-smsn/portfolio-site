import { describe, expect, it } from "vitest";
import { bandMargin, clearBand, crossesBand, keepClearOfBand, placeBeside, sidesWidth } from "../../src/lib/network/clear-band";
import { bandSettings } from "./test-settings";

const wide = { width: 1000, height: 600 };
const band = { left: 250, right: 750 };
const node = (x: number) => ({ x, y: 100, vx: 0, vy: 0 });

describe("clearBand", () => {
  it("covers its share of the width in the middle", () => {
    expect(clearBand(wide, bandSettings)).toEqual(band);
    expect(sidesWidth(wide, band)).toBe(500);
  });

  it("always leaves each side its least width", () => {
    expect(clearBand({ width: 300, height: 600 }, bandSettings)).toEqual({ left: 100, right: 200 });
  });

  it("disappears when the screen has room for the sides only", () => {
    expect(clearBand({ width: 150, height: 600 }, bandSettings)).toEqual({ left: 75, right: 75 });
  });
});

describe("bandMargin", () => {
  it("is the float distance, but never more than half a side", () => {
    expect(bandMargin(band, bandSettings)).toBe(10);
    expect(bandMargin({ left: 12, right: 50 }, bandSettings)).toBe(6);
  });
});

describe("placeBeside", () => {
  it("spreads the first half of the shares over the left side and the rest over the right", () => {
    expect(placeBeside(0, wide, band, 10)).toBe(0);
    expect(placeBeside(0.25, wide, band, 10)).toBe(120);
    expect(placeBeside(0.5, wide, band, 10)).toBe(760);
    expect(placeBeside(0.999, wide, band, 10)).toBeCloseTo(999.52);
  });
});

describe("keepClearOfBand", () => {
  it("moves a node inside the band or its margin to the nearer side", () => {
    expect(keepClearOfBand(node(300), band, 10).x).toBe(240);
    expect(keepClearOfBand(node(245), band, 10).x).toBe(240);
    expect(keepClearOfBand(node(700), band, 10).x).toBe(760);
  });

  it("leaves a node on a side where it is", () => {
    expect(keepClearOfBand(node(100), band, 10).x).toBe(100);
    expect(keepClearOfBand(node(900), band, 10).x).toBe(900);
  });
});

describe("crossesBand", () => {
  it("is true only for a line from one side to the other", () => {
    expect(crossesBand({ x: 200, y: 0 }, { x: 800, y: 0 }, band)).toBe(true);
    expect(crossesBand({ x: 100, y: 0 }, { x: 200, y: 0 }, band)).toBe(false);
    expect(crossesBand({ x: 200, y: 0 }, { x: 400, y: 0 }, band)).toBe(false);
  });

  it("is false for a band of no width", () => {
    expect(crossesBand({ x: 0, y: 0 }, { x: 100, y: 0 }, { left: 50, right: 50 })).toBe(false);
  });
});
