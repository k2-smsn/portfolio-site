import type { BranchKey } from "@/lib/projects/project-schema";
import type { SnippetView } from "@/lib/projects/project-types";

// SHARED GRAPH TYPES

export type Point = { x: number; y: number };

export type Size = { width: number; height: number };

// THE TREE
// Every node of the graph with its parent and children. The root is the site's owner, its children are the
// projects, a project's children are its two links and its three branches, and a branch's children are its 2
// snippets. Links and snippets have no children.

type NodeBase = { id: string; label: string; parentId: string | null; childIds: string[] };

export type RootNode = NodeBase & { kind: "root" };
export type ProjectNode = NodeBase & { kind: "project"; projectId: string; summary: string };
export type LinkNode = NodeBase & { kind: "link"; href: string };
export type BranchNode = NodeBase & { kind: "branch"; branchKey: BranchKey; projectTitle: string };
export type SnippetNode = NodeBase & { kind: "snippet"; branchLabel: string; snippet: SnippetView; code: CodePlace };

// Where a snippet's highlighted code is: the project whose file holds it, and its name in that file.
export type CodePlace = { projectId: string; key: string };

export type TreeNode = RootNode | ProjectNode | LinkNode | BranchNode | SnippetNode;

export type GraphTree = { rootId: string; nodes: Record<string, TreeNode> };

// The ids of the nodes drawn around the focus: its parent and children, and for each of them its own children,
// drawn as satellites. The focus itself is never a satellite, so the parent's satellites are the focus's siblings.
// `cardIds` names the children drawn as cards that show their content, instead of a marker with a label.
// `labels` gives the label of every node drawn around the focus, so the layout can keep room for it.
export type Neighbours = {
  parentId: string | null;
  childIds: string[];
  satelliteIds: Record<string, string[]>;
  cardIds: string[];
  labels: Record<string, string>;
};

// THE LAYOUT
// Positions are in screen pixels. The node in focus sits at `centre` and shows its content in a panel. Its
// neighbours, the parent and the children, sit around it. `angle` is the direction a node lies in from the node it
// hangs from, and its label goes on the side `labelAngle` points to.

// A label beside its node may be raised by `labelLift` pixels, to clear the panel.
export type PlacedNeighbour = Point & { id: string; angle: number; labelAngle: number; isParent: boolean; labelLift?: number };

// A satellite is a child of a ring node, drawn small beside it, one level further from the focus.
export type PlacedSatellite = Point & { id: string; ownerId: string; angle: number; labelAngle: number };

// Where everything goes, and how tall the picture is: the screen's height, or more when the page has to scroll.
export type FocusLayout = { centre: Point; neighbours: PlacedNeighbour[]; satellites: PlacedSatellite[]; height: number };
