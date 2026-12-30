import type { TreeNode } from "@/lib/graph/graph-types";

// NODE COLOURS
// The Tailwind classes that colour each node, from the `--color-node-*` theme colours in `globals.css`. Each kind of
// node has its own colour, except a branch, which takes the colour of its topic, so security, performance and system
// design differ. Every class is written out in full, so Tailwind finds it when it scans the source. `fill` paints a
// marker and the dots that travel along the lines, and `ring` the outline of a hollow link or a parent's second ring.
export type ColourKey = "root" | "project" | "link" | "snippet" | "security" | "performance" | "systemDesign";

export type NodeColour = { fill: string; ring: string };

export const NODE_COLOUR: Record<ColourKey, NodeColour> = {
  root: { fill: "bg-node-root", ring: "border-node-root" },
  project: { fill: "bg-node-project", ring: "border-node-project" },
  link: { fill: "bg-node-link", ring: "border-node-link" },
  snippet: { fill: "bg-node-snippet", ring: "border-node-snippet" },
  security: { fill: "bg-node-security", ring: "border-node-security" },
  performance: { fill: "bg-node-performance", ring: "border-node-performance" },
  systemDesign: { fill: "bg-node-system-design", ring: "border-node-system-design" },
};

export function colourOf(node: TreeNode): ColourKey {
  return node.kind === "branch" ? node.branchKey : node.kind;
}
