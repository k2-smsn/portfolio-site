import { describe, expect, it } from "vitest";
import { cutLinks } from "../../src/lib/network/cut-links";
import { distanceBetween } from "../../src/lib/network/network-math";
import { networkStyle } from "../../src/lib/network/network-settings";
import { nodeAt } from "./test-settings";

const style = { ...networkStyle, depth: { far: { size: 0.5, light: 0.2 }, near: { size: 2, light: 2 } } };
const looks = [{ opacity: 0.5, width: 2 }, { opacity: 0.1, width: 1 }];
const nodes = [nodeAt(0, 0, 0), nodeAt(80, 60, 1), nodeAt(0, 60, 1)];

describe("cutLinks", () => {
  it("cuts a line into pieces that join up and widen from far to near", () => {
    const tapers = cutLinks(nodes, [{ from: 0, to: 1, level: 0, strength: 1 }], looks, style).flatMap((shade) => shade.tapers);
    expect(tapers[0]).toMatchObject({ from: { x: 0, y: 0 }, fromWidth: 1 });
    expect(tapers.at(-1)).toMatchObject({ to: { x: 80, y: 60 }, toWidth: 4 });
    tapers.slice(1).forEach(({ from, fromWidth }, index) => {
      expect(from).toEqual(tapers[index]!.to);
      expect(fromWidth).toBe(tapers[index]!.toWidth);
    });
    expect(tapers.reduce((sum, { from, to }) => sum + distanceBetween(from, to), 0)).toBeCloseTo(100);
  });

  it("gives each piece its shade, from faint at the far end to bright at the near one, whichever way the line runs", () => {
    for (const link of [{ from: 0, to: 1, level: 0, strength: 1 }, { from: 1, to: 0, level: 0, strength: 1 }]) {
      const shades = cutLinks(nodes, [link], looks, style);
      const fromFar = shades.map(({ tapers }) => Math.min(...tapers.map(({ from, to }) => Math.min(from.x, to.x))));
      expect(shades.length).toBeGreaterThan(4);
      expect(shades[0]!.opacity).toBeCloseTo(0.1, 1);
      expect(shades.at(-1)!.opacity).toBeCloseTo(1);
      expect(fromFar).toEqual([...fromFar].sort((a, b) => a - b));
    }
  });

  it("draws a weak line fainter, but as wide", () => {
    const [full, half] = [1, 0.5].map((strength) => cutLinks(nodes, [{ from: 1, to: 2, level: 0, strength }], looks, style)[0]!);
    expect(half!.opacity).toBeCloseTo(full!.opacity / 2, 1);
    expect(half!.tapers).toEqual(full!.tapers);
  });

  it("draws a line as thick as the branch is at each end", () => {
    const [thick, thin] = [{ ...nodes[1]!, thickness: 1.5 }, { ...nodes[2]!, thickness: 0.5 }];
    const [taper] = cutLinks([thick, thin], [{ from: 0, to: 1, level: 1, strength: 1 }], looks, style)[0]!.tapers;
    expect(taper).toMatchObject({ fromWidth: 3, toWidth: 1 });
  });

  it("leaves a line in one piece when both ends are as far away", () => {
    const shades = cutLinks(nodes, [{ from: 1, to: 2, level: 1, strength: 1 }], looks, style);
    expect(shades).toHaveLength(1);
    expect(shades[0]!.tapers).toHaveLength(1);
    expect(shades[0]!.opacity).toBeCloseTo(0.2, 1);
  });
});
