import { describe, expect, it } from "vitest";
import { snippetCodeKey } from "../../src/lib/projects/snippet-code";
import { buildGraphTree, neighbourhoodOf, neighboursOf, nodeOf, projectIdOf, ROOT_ID } from "../../src/lib/graph/graph-tree";
import { viewProject } from "./view-project";

describe("buildGraphTree", () => {
  const tree = buildGraphTree([viewProject("a"), viewProject("b")], "Ada");

  it("roots the tree at the owner, with one child per project", () => {
    const root = nodeOf(tree, ROOT_ID);
    expect(root).toMatchObject({ kind: "root", label: "Ada", parentId: null });
    expect(root.childIds).toEqual(["project:a", "project:b"]);
  });

  it("gives a project GitHub, its three branches and the live site, in that order", () => {
    const labels = neighboursOf(tree, "project:a").children.map((child) => child.label);
    expect(labels).toEqual(["GitHub", "Security", "Performance", "System design", "Live site"]);
  });

  it("gives each branch its 2 snippets and links them back to it", () => {
    const { parent, children } = neighboursOf(tree, "project:a:security");
    expect(parent!.id).toBe("project:a");
    expect(children.map((child) => child.kind)).toEqual(["snippet", "snippet"]);
    expect(children[0]).toMatchObject({ branchLabel: "Security", parentId: "project:a:security" });
  });

  it("keeps the links' addresses and the branch's project title", () => {
    expect(nodeOf(tree, "project:a:github")).toMatchObject({ kind: "link", href: "https://github.com/owner/a" });
    expect(nodeOf(tree, "project:b:performance")).toMatchObject({ projectTitle: "Project b" });
  });

  it("tags each branch with its topic", () => {
    expect(nodeOf(tree, "project:a:security")).toMatchObject({ kind: "branch", branchKey: "security" });
    expect(nodeOf(tree, "project:a:systemDesign")).toMatchObject({ kind: "branch", branchKey: "systemDesign" });
  });

  it("gives the root no parent and a snippet no children", () => {
    expect(neighboursOf(tree, ROOT_ID).parent).toBeNull();
    expect(neighboursOf(tree, "project:a:security:a-a").children).toEqual([]);
  });

  it("names a missing node", () => {
    expect(() => nodeOf(tree, "nope")).toThrow('The graph has no node "nope"');
  });

  it("gives the parent the focus's siblings as satellites, never the focus itself", () => {
    const around = neighbourhoodOf(tree, "project:a");
    expect(around.parentId).toBe(ROOT_ID);
    expect(around.satelliteIds[ROOT_ID]).toEqual(["project:b"]);
  });

  it("gives each child its own children as satellites", () => {
    const around = neighbourhoodOf(tree, "project:a");
    expect(around.satelliteIds["project:a:security"]).toEqual(["project:a:security:a-a", "project:a:security:a-b"]);
    expect(around.satelliteIds["project:a:github"]).toEqual([]);
  });

  it("gives the label of every node drawn around the focus, and of no other", () => {
    const around = neighbourhoodOf(tree, "project:a");
    expect(around.labels[ROOT_ID]).toBe("Ada");
    expect(around.labels["project:a:security"]).toBe(nodeOf(tree, "project:a:security").label);
    expect(around.labels["project:a:security:a-a"]).toBe(nodeOf(tree, "project:a:security:a-a").label);
    expect(around.labels["project:b"]).toBe(nodeOf(tree, "project:b").label);
    expect(around.labels["project:a"]).toBeUndefined();
    expect(around.labels["project:b:security"]).toBeUndefined();
  });

  it("draws snippet children as cards, and no other node", () => {
    expect(neighbourhoodOf(tree, "project:a:security").cardIds).toEqual(["project:a:security:a-a", "project:a:security:a-b"]);
    expect(neighbourhoodOf(tree, "project:a").cardIds).toEqual([]);
    expect(neighbourhoodOf(tree, ROOT_ID).cardIds).toEqual([]);
  });
});

describe("projectIdOf", () => {
  const tree = buildGraphTree([viewProject("a"), viewProject("b")], "Ada");

  it("gives the project that a node is in, at any depth", () => {
    for (const id of ["project:b", "project:b:github", "project:b:security", "project:b:security:b-a"]) expect(projectIdOf(tree, id)).toBe("b");
  });

  it("gives null for the owner's node", () => {
    expect(projectIdOf(tree, ROOT_ID)).toBeNull();
  });
});

describe("the code of a snippet node", () => {
  it("is found by its project and by the name it has in the project's code file", () => {
    const tree = buildGraphTree([viewProject("a")], "Ada");
    expect(nodeOf(tree, "project:a:security:a-a")).toMatchObject({ code: { projectId: "a", key: snippetCodeKey("security", "a-a") } });
  });
});
