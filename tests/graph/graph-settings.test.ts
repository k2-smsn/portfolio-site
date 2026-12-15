import { describe, expect, it } from "vitest";
import { BASE_TEXT_SIZE, graphSettings, scaleToText } from "../../src/lib/graph/graph-settings";

describe("scaleToText", () => {
  it("leaves the settings as they are at the smallest text size", () => {
    expect(scaleToText(graphSettings, BASE_TEXT_SIZE)).toEqual(graphSettings);
  });

  it("grows every node and label size with the text, and nothing else", () => {
    const grown = scaleToText(graphSettings, BASE_TEXT_SIZE * 1.375);
    expect(grown.nodeReach).toBeCloseTo(graphSettings.nodeReach * 1.375);
    expect(grown.nodeLabel.width).toBeCloseTo(graphSettings.nodeLabel.width * 1.375);
    expect(grown.nodeLabel.lineHeight).toBeCloseTo(graphSettings.nodeLabel.lineHeight * 1.375);
    expect(grown.nodeLabel.charsPerLine).toBe(graphSettings.nodeLabel.charsPerLine);
    expect(grown.stackColumn).toBeCloseTo(graphSettings.stackColumn * 1.375);
    expect(grown.stackRow).toBeCloseTo(graphSettings.stackRow * 1.375);
    expect(grown.satelliteReach).toBeCloseTo(graphSettings.satelliteReach * 1.375);
    expect(grown.satelliteLabel.width).toBeCloseTo(graphSettings.satelliteLabel.width * 1.375);
    expect(grown.satelliteLabel.lineHeight).toBeCloseTo(graphSettings.satelliteLabel.lineHeight * 1.375);
    expect(grown.satelliteLabel.gap).toBe(graphSettings.satelliteLabel.gap);
    expect(grown.ringGap).toBe(graphSettings.ringGap);
    expect(grown.margin).toBe(graphSettings.margin);
    expect(grown.satelliteDistance).toBe(graphSettings.satelliteDistance);
  });

  it("never shrinks the room below what the smallest text needs", () => {
    expect(scaleToText(graphSettings, 12)).toEqual(graphSettings);
  });
});
