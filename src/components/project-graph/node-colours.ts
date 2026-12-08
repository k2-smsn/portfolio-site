import type { TreeNode } from "@/lib/graph/graph-types";

// NODE COLOURS
// The Tailwind classes that colour each node, from the `--color-node-*` theme colours in `globals.css`. Each kind of
// node has its own colour, except a branch, which takes the colour of its topic, so security, performance and system
// design differ. Every class is written out in full, so Tailwind finds it when it scans the source. `fill` paints a
// marker, `ring` the outline of a hollow link or a parent's second ring, and `pulse` the dots that travel along the
// lines.
export type ColourKey = "root" | "project" | "link" | "snippet" | "security" | "performance" | "systemDesign";

export type NodeColour = { fill: string; ring: string; pulse: string };

export const NODE_COLOUR: Record<ColourKey, NodeColour> = {
  root: { fill: "bg-node-root", ring: "border-node-root", pulse: "fill-node-root" },
  project: { fill: "bg-node-project", ring: "border-node-project", pulse: "fill-node-project" },
  link: { fill: "bg-node-link", ring: "border-node-link", pulse: "fill-node-link" },
  snippet: { fill: "bg-node-snippet", ring: "border-node-snippet", pulse: "fill-node-snippet" },
  security: { fill: "bg-node-security", ring: "border-node-security", pulse: "fill-node-security" },
  performance: { fill: "bg-node-performance", ring: "border-node-performance", pulse: "fill-node-performance" },
  systemDesign: { fill: "bg-node-system-design", ring: "border-node-system-design", pulse: "fill-node-system-design" },
};

export function colourOf(node: TreeNode): ColourKey {
  return node.kind === "branch" ? node.branchKey : node.kind;
}
