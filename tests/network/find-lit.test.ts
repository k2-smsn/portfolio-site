import { describe, expect, it } from "vitest";
import { findLit } from "../../src/lib/network/find-lit";
import { nodeAt } from "./test-settings";

const nodes = [nodeAt(10, 0), nodeAt(20, 0), nodeAt(0, 100)];

describe("findLit", () => {
  it("finds only the nodes that are lit enough to see", () => {
    expect(findLit(nodes, [0.8, 0.001, 0.4])).toEqual([
      { node: nodes[0], light: 0.8 },
      { node: nodes[2], light: 0.4 },
    ]);
  });

  it("finds nothing before there has been a cursor", () => {
    expect(findLit(nodes, [])).toEqual([]);
  });
});
