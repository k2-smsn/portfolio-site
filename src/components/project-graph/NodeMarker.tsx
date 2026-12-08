import type { TreeNode } from "@/lib/graph/graph-types";
import { colourOf, NODE_COLOUR } from "./node-colours";

// The shape that stands for a node in the ring or as a satellite. Projects and branches are filled circles, links
// are hollow rings, snippets are diamonds, and the owner is a filled circle. A parent gets a second ring around it,
// and a satellite is drawn smaller and darker. Each kind has its own colour, each branch its own within that, and a
// parent's second ring takes it too. A satellite is darkened rather than made see-through, so the line running to its
// centre stays hidden behind it.
export function NodeMarker({
  node,
  isParent = false,
  small = false,
  grow = false,
}: {
  node: TreeNode;
  isParent?: boolean;
  small?: boolean;
  grow?: boolean;
}) {
  const shape = SHAPES[node.kind];
  const colour = NODE_COLOUR[colourOf(node)];
  return (
    <>
      {isParent && <Centred size={PARENT_RING} className={`rounded-full border opacity-55 ${colour.ring}`} />}
      <Centred
        size={small ? Math.round(shape.size * SATELLITE_SCALE) : shape.size}
        className={`${shape.className} ${shape.hollow ? colour.ring : colour.fill} transition duration-200 ${small ? "brightness-70 group-hover:brightness-100" : ""} ${grow ? "group-hover:scale-125 group-focus-visible:scale-125" : ""}`}
      />
    </>
  );
}

const SATELLITE_SCALE = 0.62;

// The second ring round a parent, in pixels across.
const PARENT_RING = 84;

// A hollow shape takes its colour on its outline, any other on its fill.
const SHAPES: Record<TreeNode["kind"], { size: number; className: string; hollow?: boolean }> = {
  root: { size: 45, className: "rounded-full" },
  project: { size: 48, className: "rounded-full" },
  branch: { size: 33, className: "rounded-full" },
  link: { size: 39, className: "rounded-full border-[3px] bg-ink", hollow: true },
  snippet: { size: 30, className: "rotate-45" },
};

function Centred({ size, className }: { size: number; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
