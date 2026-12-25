import { describe, expect, it } from "vitest";
import { onScreen, reachOn, scaleOn } from "../../src/lib/network/on-screen";
import { testSettings } from "./test-settings";

describe("onScreen", () => {
  it("finds the point at a share of the width and the height", () => {
    expect(onScreen({ x: 0.5, y: 0.1 }, { width: 200, height: 1000 })).toEqual({ x: 100, y: 100 });
  });
});

describe("reachOn and scaleOn", () => {
  it("follow the shorter side of the screen, down to the least reach and up to full size", () => {
    expect(reachOn({ width: 200, height: 1000 }, testSettings)).toBe(100);
    expect(reachOn({ width: 20, height: 1000 }, testSettings)).toBe(50);
    expect(scaleOn({ width: 200, height: 1000 }, testSettings)).toBe(0.5);
    expect(scaleOn({ width: 2000, height: 1000 }, testSettings)).toBe(1);
  });
});
