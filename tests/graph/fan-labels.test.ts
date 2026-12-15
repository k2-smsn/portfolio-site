import { describe, expect, it } from "vitest";
import { labelBesideFans } from "../../src/lib/graph/fan-labels";
import { graphSettings } from "../../src/lib/graph/graph-settings";

// Positions are relative to the middle of a panel 200 wide and 100 tall. A node reaches 10, every label is one line
// 40 wide and 40 tall, and a raised label keeps 5 clear of the panel.
const settings = {
  ...graphSettings,
  nodeReach: 10,
  nodeLabel: { width: 40, lineHeight: 40, charsPerLine: 10 },
  labelClearance: 5,
  satelliteReach: 10,
  satelliteLabel: { width: 40, lineHeight: 40, charsPerLine: 10, gap: 10 },
};
const panel = { width: 200, height: 100 };
const labels = { a: "ten letter", s: "ten letter" };
const around = { panel, settings, labels };
const node = (x: number, y: number, angle: number) => ({ id: "a", x, y, angle, labelAngle: angle, isParent: false });
const satellite = (x: number, y: number, labelAngle: number) => ({ id: "s", ownerId: "a", x, y, angle: labelAngle, labelAngle });

describe("labelBesideFans", () => {
  it("leaves a node without satellites as it is", () => {
    const plain = node(200, -40, -0.3);
    expect(labelBesideFans([plain], [], around)).toEqual([plain]);
  });

  it("raises a label facing the middle just enough to clear the panel's top edge", () => {
    // Centred on the node the label would end at -20, so it rises 35 to end 5 above the panel's top edge at -50.
    const [placed] = labelBesideFans([node(200, -40, -0.3)], [satellite(320, -40, 0)], around);
    expect(placed!.labelAngle).toBe(Math.PI);
    expect(placed!.labelLift).toBeCloseTo(35);
  });

  it("does not raise a label by more than its own height, and turns it instead", () => {
    // Clearing the panel would take a rise of 55, more than the label's 40.
    const [placed] = labelBesideFans([node(200, -20, -0.1)], [satellite(320, -20, 0)], around);
    expect(placed!.labelLift).toBeUndefined();
    expect(placed!.labelAngle).not.toBe(Math.PI);
  });

  it("moves a label off a side its own satellite takes, to the next clear side", () => {
    // Below the panel the label would turn a quarter to the right, where the satellite sits, so it goes left.
    const [placed] = labelBesideFans([node(0, 150, Math.PI / 2)], [satellite(40, 150, 0)], around);
    expect(placed!.labelAngle).toBeCloseTo(Math.PI);
  });
});
