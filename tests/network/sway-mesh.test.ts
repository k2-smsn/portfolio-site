import { describe, expect, it } from "vitest";
import { distanceBetween } from "../../src/lib/network/network-math";
import { smoothNoise } from "../../src/lib/network/smooth-noise";
import { swayMesh } from "../../src/lib/network/sway-mesh";
import { lineNodeAt, nodeAt, testSettings } from "./test-settings";

const area = { width: 200, height: 1000 };
// Three nodes one below the other, each as far out on a branch as the reach.
const line = [nodeAt(100, 200), nodeAt(100, 300), nodeAt(100, 400)];
const moments = Array.from({ length: 200 }, (_, index) => index * 0.37);
const sideways = (seconds: number, node: number) => swayMesh(line, area, seconds, 5, testSettings)[node]!.x - 100;

describe("swayMesh", () => {
  it("runs a bend down the line, so each node repeats what the one above it did", () => {
    // The nodes are one bend length apart, and half a bend passes in a second.
    for (const seconds of moments) expect(sideways(seconds + 2, 1)).toBeCloseTo(sideways(seconds, 0));
  });

  it("swings to both sides, and never further than the sway", () => {
    // The line sways by up to 5 and a node one reach out by up to 20 more.
    const swings = moments.map((seconds) => sideways(seconds, 0));
    expect(Math.max(...swings)).toBeGreaterThan(8);
    expect(Math.min(...swings)).toBeLessThan(-8);
    expect(Math.max(...swings.map(Math.abs))).toBeLessThanOrEqual(25);
  });

  it("sways the centre line a little, and branches more towards their tips", () => {
    const nodes = [lineNodeAt(100, 200), { ...nodeAt(100, 200), out: 50 }, nodeAt(100, 200)];
    const swayed = moments.map((seconds) => swayMesh(nodes, area, seconds, 5, testSettings));
    const [onLine, halfway, tip] = nodes.map((_, index) => Math.max(...swayed.map((moment) => Math.abs(moment[index]!.x - 100))));
    expect(onLine).toBeGreaterThan(1);
    expect(onLine).toBeLessThanOrEqual(5);
    expect(halfway).toBeGreaterThan(2 * onLine!);
    expect(tip).toBeGreaterThan(1.4 * halfway!);
  });

  it("carries a branch along with the line, so the two never come apart where they meet", () => {
    for (const seconds of moments) {
      const [onLine, justOut] = swayMesh([lineNodeAt(100, 200), { ...nodeAt(100, 200), out: 0.01 }], area, seconds, 5, testSettings);
      expect(distanceBetween(onLine!, justOut!)).toBeLessThan(0.02);
    }
  });

  it("moves far nodes less than near ones", () => {
    const [far, near] = [nodeAt(100, 200, 0), nodeAt(100, 200, 1)];
    for (const seconds of moments) {
      const [farNow, nearNow] = swayMesh([far, near], area, seconds, 5, testSettings);
      expect(farNow!.x - 100).toBeCloseTo(testSettings.farSway * (nearNow!.x - 100));
    }
  });

  it("moves without jumps", () => {
    for (const seconds of moments) {
      const [before, after] = [seconds, seconds + 1 / 60].map((at) => swayMesh(line, area, at, 5, testSettings));
      before!.forEach((node, index) => expect(distanceBetween(node, after![index]!)).toBeLessThan(1.5));
    }
  });

  it("sways another way for another seed", () => {
    expect(swayMesh(line, area, 3, 5, testSettings)).not.toEqual(swayMesh(line, area, 3, 6, testSettings));
  });
});

describe("smoothNoise", () => {
  it("stays between -1 and 1 and gives the same curve for the same seed", () => {
    for (const at of moments) {
      expect(Math.abs(smoothNoise(9, at))).toBeLessThanOrEqual(1);
      expect(smoothNoise(9, at)).toBe(smoothNoise(9, at));
    }
  });

  it("has no corners, and does not halt at every whole number", () => {
    const slopeAt = (at: number) => (smoothNoise(9, at + 0.001) - smoothNoise(9, at - 0.001)) / 0.002;
    for (const at of moments) expect(Math.abs(slopeAt(at + 0.01) - slopeAt(at))).toBeLessThan(0.05);
    const slopes = Array.from({ length: 100 }, (_, at) => Math.abs(slopeAt(at)));
    expect(slopes.filter((slope) => slope > 0.1).length).toBeGreaterThan(60);
  });

  it("does not repeat itself", () => {
    const heights = Array.from({ length: 300 }, (_, at) => smoothNoise(9, at).toFixed(6));
    expect(new Set(heights).size).toBe(300);
  });
});
