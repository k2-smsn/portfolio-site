import type { BranchView, ProjectView } from "@/lib/projects/project-types";
import { snippetCodeKey } from "@/lib/projects/snippet-code";
import type { GraphTree, Neighbours, TreeNode } from "./graph-types";

export const ROOT_ID = "root";

// Builds the tree of graph nodes from the prepared projects. Ids are built from the project, branch and snippet
// ids, so they are unique across projects and stay the same between builds.
export function buildGraphTree(projects: ProjectView[], ownerName: string): GraphTree {
  const projectNodes = projects.flatMap(projectSubtree);
  const root: TreeNode = {
    id: ROOT_ID,
    kind: "root",
    label: ownerName,
    parentId: null,
    childIds: projects.map((project) => projectNodeId(project.id)),
  };
  return { rootId: ROOT_ID, nodes: indexById([root, ...projectNodes]) };
}

// The node's parent and children, which are the nodes drawn around it when it is in focus.
export function neighboursOf(tree: GraphTree, id: string): { parent: TreeNode | null; children: TreeNode[] } {
  const node = nodeOf(tree, id);
  return {
    parent: node.parentId ? nodeOf(tree, node.parentId) : null,
    children: node.childIds.map((childId) => nodeOf(tree, childId)),
  };
}

// The ids of every node drawn around the focus, with each neighbour's own children as its satellites. Snippet
// children are drawn as cards, and every drawn node comes with its label.
export function neighbourhoodOf(tree: GraphTree, focusId: string): Neighbours {
  const { parent, children } = neighboursOf(tree, focusId);
  const around = parent ? [parent, ...children] : children;
  const satelliteIds = Object.fromEntries(around.map((node) => [node.id, node.childIds.filter((id) => id !== focusId)]));
  const drawn = [...around.map((node) => node.id), ...Object.values(satelliteIds).flat()];
  return {
    parentId: parent?.id ?? null,
    childIds: children.map((child) => child.id),
    satelliteIds,
    cardIds: children.filter((child) => child.kind === "snippet").map((child) => child.id),
    labels: Object.fromEntries(drawn.map((id) => [id, nodeOf(tree, id).label])),
  };
}

export function nodeOf(tree: GraphTree, id: string): TreeNode {
  const node = tree.nodes[id];
  if (!node) throw new Error(`The graph has no node "${id}"`);
  return node;
}

// The project a node belongs to, which is null for the owner's node.
export function projectIdOf(tree: GraphTree, id: string): string | null {
  const node = nodeOf(tree, id);
  if (node.kind === "project") return node.projectId;
  return node.parentId ? projectIdOf(tree, node.parentId) : null;
}

// The id of a project's node in the graph, from the project's own id.
export function projectNodeId(projectSlug: string): string {
  return `project:${projectSlug}`;
}

// A project's children go round it in this order: GitHub, the three branches, then the live site.
function projectSubtree(project: ProjectView): TreeNode[] {
  const id = projectNodeId(project.id);
  const github = linkNode(`${id}:github`, "GitHub", project.links.github, id);
  const live = linkNode(`${id}:live`, "Live site", project.links.live, id);
  const branches = project.branches.map((branch) => branchSubtree(branch, id, project));
  const node: TreeNode = {
    id,
    kind: "project",
    label: project.title,
    projectId: project.id,
    summary: project.summary,
    parentId: ROOT_ID,
    childIds: [github.id, ...branches.map(([branchNode]) => branchNode!.id), live.id],
  };
  return [node, github, ...branches.flat(), live];
}

function linkNode(id: string, label: string, href: string, parentId: string): TreeNode {
  return { id, kind: "link", label, href, parentId, childIds: [] };
}

function branchSubtree(branch: BranchView, parentId: string, project: ProjectView): TreeNode[] {
  const id = `${parentId}:${branch.key}`;
  const snippets: TreeNode[] = branch.snippets.map((snippet) => ({
    id: `${id}:${snippet.id}`,
    kind: "snippet",
    label: snippet.title,
    branchLabel: branch.label,
    snippet,
    code: { projectId: project.id, key: snippetCodeKey(branch.key, snippet.id) },
    parentId: id,
    childIds: [],
  }));
  const node: TreeNode = {
    id,
    kind: "branch",
    branchKey: branch.key,
    label: branch.label,
    projectTitle: project.title,
    parentId,
    childIds: snippets.map((snippet) => snippet.id),
  };
  return [node, ...snippets];
}

function indexById(nodes: TreeNode[]): Record<string, TreeNode> {
  return Object.fromEntries(nodes.map((node) => [node.id, node]));
}
