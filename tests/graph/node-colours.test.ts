import { describe, expect, it } from "vitest";
import { colourOf } from "../../src/components/project-graph/node-colours";
import { buildGraphTree, nodeOf, ROOT_ID } from "../../src/lib/graph/graph-tree";
import { viewProject } from "./view-project";

describe("colourOf", () => {
  const tree = buildGraphTree([viewProject("a")], "Ada");

  it("colours a node by its kind", () => {
    expect(colourOf(nodeOf(tree, ROOT_ID))).toBe("root");
    expect(colourOf(nodeOf(tree, "project:a"))).toBe("project");
    expect(colourOf(nodeOf(tree, "project:a:github"))).toBe("link");
    expect(colourOf(nodeOf(tree, "project:a:security:a-a"))).toBe("snippet");
  });

  it("colours a branch by its topic, so the three branches differ", () => {
    expect(colourOf(nodeOf(tree, "project:a:security"))).toBe("security");
    expect(colourOf(nodeOf(tree, "project:a:performance"))).toBe("performance");
    expect(colourOf(nodeOf(tree, "project:a:systemDesign"))).toBe("systemDesign");
  });
});
