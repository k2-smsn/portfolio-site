import { describe, expect, it } from "vitest";
import { lineCount, neighbourExtent, satelliteExtent } from "../../src/lib/graph/node-extent";
import { graphSettings } from "../../src/lib/graph/graph-settings";

// A node reaches 10 for itself. A full label is 40 wide with lines 20 tall and 10 characters to a line, and a
// satellite's label starts 10 out from its point.
const settings = {
  ...graphSettings,
  nodeReach: 10,
  nodeLabel: { width: 40, lineHeight: 20, charsPerLine: 10 },
  satelliteReach: 10,
  satelliteLabel: { width: 40, lineHeight: 20, charsPerLine: 10, gap: 10 },
};
const neighbour = (labelAngle: number) => ({ id: "a", x: 0, y: 0, angle: labelAngle, labelAngle, isParent: false });
const satellite = (labelAngle: number) => ({ id: "s", ownerId: "a", x: 0, y: 0, angle: labelAngle, labelAngle });

describe("lineCount", () => {
  it("wraps words onto a new line when the next one does not fit", () => {
    expect(lineCount("", 10)).toBe(1);
    expect(lineCount("short", 10)).toBe(1);
    expect(lineCount("ten letter", 10)).toBe(1);
    expect(lineCount("ten letters", 10)).toBe(2);
    expect(lineCount("Photography IMS", 12)).toBe(2);
  });

  it("gives a word longer than a line as many lines as it fills", () => {
    expect(lineCount("abcdefghijklmnopqrstuvwxy", 10)).toBe(3);
    expect(lineCount("ab abcdefghijklmnopqrstuvwxy cd", 10)).toBe(4);
  });

  it("counts the real satellite labels at their real line length as the browser wraps them", () => {
    const { charsPerLine } = graphSettings.satelliteLabel;
    expect(lineCount("Photo uploads straight to S3", charsPerLine)).toBe(2);
    expect(lineCount("Cached app and uncached API on one address", charsPerLine)).toBe(3);
    expect(lineCount("A payment webhook that trusts nothing", charsPerLine)).toBe(3);
  });
});

describe("neighbourExtent", () => {
  it("reaches the label's full width out on its side, and half a two line label above and below", () => {
    // Two lines are 40 tall, so 20 above and below, more than the node's own 10.
    expect(neighbourExtent(neighbour(0), "two short lines", settings)).toEqual({ left: 10, right: 50, up: 20, down: 20 });
    expect(neighbourExtent(neighbour(Math.PI), "two short lines", settings)).toEqual({ left: 50, right: 10, up: 20, down: 20 });
  });

  it("reaches the label's height out above or below, and half its width to each side", () => {
    expect(neighbourExtent(neighbour(Math.PI / 2), "two short lines", settings)).toEqual({ left: 20, right: 20, up: 10, down: 50 });
    expect(neighbourExtent(neighbour(-Math.PI / 2), "two short lines", settings)).toEqual({ left: 20, right: 20, up: 50, down: 10 });
  });

  it("makes a short label of one line only as wide as its characters", () => {
    // Five of ten characters are half the width, 20.
    expect(neighbourExtent(neighbour(0), "short", settings).right).toBe(30);
  });
});

describe("satelliteExtent", () => {
  it("starts the label the gap out along its spoke and reaches past it by the label's size", () => {
    // A full line is 40 wide and 20 tall. Straight right it runs from 10 to 50 and is centred down.
    expect(satelliteExtent(satellite(0), "ten letter", settings)).toEqual({ left: 10, right: 50, up: 10, down: 10 });
    // Straight down it runs from 10 to 30 and is centred across.
    const down = satelliteExtent(satellite(Math.PI / 2), "ten letter", settings);
    expect(down.left).toBeCloseTo(20);
    expect(down.right).toBeCloseTo(20);
    expect(down.up).toBeCloseTo(10);
    expect(down.down).toBeCloseTo(30);
  });
});
