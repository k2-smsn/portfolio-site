import { describe, expect, it } from "vitest";
import { findLinks } from "../../src/lib/network/find-links";
import { testSettings } from "./test-settings";

const noBand = { left: 0, right: 0 };

describe("findLinks", () => {
  it("never joins nodes on opposite sides of the band", () => {
    const band = { left: 40, right: 60 };
    const { between } = findLinks([{ x: 30, y: 0 }, { x: 70, y: 0 }, { x: 35, y: 0 }], null, band, testSettings);
    expect(between).toHaveLength(1);
    expect(between[0]).toMatchObject({ from: { x: 30 }, to: { x: 35 } });
  });

  it("joins two close nodes, stronger the closer they are", () => {
    const { between } = findLinks([{ x: 0, y: 0 }, { x: 25, y: 0 }], null, noBand, testSettings);
    expect(between).toHaveLength(1);
    expect(between[0]!.strength).toBe(0.75);
  });

  it("does not join nodes beyond the link distance", () => {
    const { between } = findLinks([{ x: 0, y: 0 }, { x: 150, y: 0 }], null, noBand, testSettings);
    expect(between).toEqual([]);
  });

  it("joins each pair once", () => {
    const { between } = findLinks([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }], null, noBand, testSettings);
    expect(between).toHaveLength(3);
  });

  it("joins only the nodes in reach to the cursor", () => {
    const near = { x: 50, y: 0 };
    const far = { x: 500, y: 0 };
    const { toCursor } = findLinks([near, far], { x: 0, y: 0 }, noBand, testSettings);
    expect(toCursor).toEqual([{ from: near, to: { x: 0, y: 0 }, strength: 0.5 }]);
  });

  it("draws no cursor lines when there is no cursor", () => {
    expect(findLinks([{ x: 0, y: 0 }], null, noBand, testSettings).toCursor).toEqual([]);
  });
});
