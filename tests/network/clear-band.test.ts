import { describe, expect, it } from "vitest";
import { bandMargin, clearBand, crossesBand, keepClearOfBand, placeOnSide, sideOf, sidesWidth } from "../../src/lib/network/clear-band";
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

describe("placeOnSide", () => {
  it("spreads the shares across the side it is given", () => {
    expect(placeOnSide("left", 0, band, 10, 0)).toBe(0);
    expect(placeOnSide("left", 0.5, band, 10, 0)).toBe(120);
    expect(placeOnSide("right", 0, band, 10, 0)).toBe(760);
    expect(placeOnSide("right", 1, band, 10, 0)).toBe(1000);
  });

  it("keeps the inset away from the outer edges", () => {
    expect(placeOnSide("left", 0, band, 10, 20)).toBe(20);
    expect(placeOnSide("right", 1, band, 10, 20)).toBe(980);
  });
});

describe("sideOf", () => {
  it("names the side of the band's middle a point is on", () => {
    expect(sideOf(100, band)).toBe("left");
    expect(sideOf(900, band)).toBe("right");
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
