import { describe, expect, it } from "vitest";
import { findLit } from "../../src/lib/network/find-lit";
import { nodeAt } from "./test-settings";

const cursor = { x: 0, y: 0 };

describe("findLit", () => {
  it("finds only the nodes that are lit, with a line as strong as their light", () => {
    const nodes = [nodeAt(10, 0), nodeAt(20, 0), nodeAt(0, 100)];
    expect(findLit(nodes, [0.8, 0, 0.4], cursor, 100)).toEqual([
      { node: nodes[0], light: 0.8, link: 0.8 },
      { node: nodes[2], light: 0.4, link: 0.4 },
    ]);
  });

  it("lets go of the line of a node the cursor has left behind, while the node is still lit", () => {
    const [leaving, gone] = findLit([nodeAt(125, 0), nodeAt(900, 0)], [0.8, 0.8], cursor, 100);
    expect(leaving).toMatchObject({ light: 0.8, link: 0.4 });
    expect(gone).toMatchObject({ light: 0.8, link: 0 });
  });

  it("finds nothing before there has been a cursor", () => {
    expect(findLit([nodeAt(0, 0)], [1], null, 100)).toEqual([]);
  });
});
