import type { TreeNode } from "@/lib/graph/graph-types";

// The shape that stands for a node in the ring or as a satellite. Projects and branches are filled circles, links
// are hollow rings, snippets are diamonds, and the owner is a filled circle. A parent gets a second ring around it,
// and a satellite is drawn smaller and fainter.
export function NodeMarker({
  kind,
  isParent = false,
  small = false,
  grow = false,
}: {
  kind: TreeNode["kind"];
  isParent?: boolean;
  small?: boolean;
  grow?: boolean;
}) {
  const shape = SHAPES[kind];
  return (
    <>
      {isParent && <Centred size={PARENT_RING} className="rounded-full border border-smoke/55" />}
      <Centred
        size={small ? Math.round(shape.size * SATELLITE_SCALE) : shape.size}
        className={`${shape.className} transition duration-200 ${small ? "opacity-70 group-hover:opacity-100" : ""} ${grow ? "group-hover:scale-125 group-focus-visible:scale-125" : ""}`}
      />
    </>
  );
}

const SATELLITE_SCALE = 0.62;

// The second ring round a parent, in pixels across.
const PARENT_RING = 84;

const SHAPES: Record<TreeNode["kind"], { size: number; className: string }> = {
  root: { size: 45, className: "rounded-full bg-smoke" },
  project: { size: 48, className: "rounded-full bg-smoke" },
  branch: { size: 33, className: "rounded-full bg-smoke" },
  link: { size: 39, className: "rounded-full border-[3px] border-smoke bg-slate-blue" },
  snippet: { size: 30, className: "rotate-45 bg-smoke" },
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
