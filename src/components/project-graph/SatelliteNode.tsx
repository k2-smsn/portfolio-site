import { labelSide, type LabelSide } from "@/lib/graph/graph-math";
import type { PlacedSatellite, TreeNode } from "@/lib/graph/graph-types";
import { NodeMarker } from "./NodeMarker";

type SatelliteProps = {
  node: TreeNode;
  placed: PlacedSatellite;
  onSelect: (id: string) => void;
};

// A child of a ring node, drawn small and faint beside it so the graph shows one level more than the ring. Its
// name is small too and brightens on hover. Choosing it moves the focus straight to it, and a link opens its page
// in a new tab.
export function SatelliteNode({ node, placed, onSelect }: SatelliteProps) {
  const content = (
    <>
      <NodeMarker kind={node.kind} small grow />
      <span className={`halo absolute w-28 px-1 text-[0.7rem] leading-tight text-smoke/60 transition-colors group-hover:text-smoke group-focus-visible:text-smoke ${LABEL_PLACE[labelSide(placed.labelAngle)]}`}>
        <span className="sr-only">{node.kind === "link" ? "" : "Open "}</span>
        {node.label}
        {node.kind === "link" && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </>
  );

  if (node.kind === "link") {
    return (
      <a href={node.href} target="_blank" rel="noopener noreferrer" className={HIT_AREA}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onSelect(node.id)} className={`${HIT_AREA} cursor-pointer`}>
      {content}
    </button>
  );
}

// A square of 32 pixels round the satellite's point. Satellites sit close together, so their hit areas are smaller
// than a ring node's.
const HIT_AREA =
  "group absolute -top-4 -left-4 h-8 w-8 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-smoke";

const LABEL_PLACE: Record<LabelSide, string> = {
  right: "left-full top-1/2 -translate-y-1/2 text-left",
  left: "right-full top-1/2 -translate-y-1/2 text-right",
  top: "bottom-full left-1/2 -translate-x-1/2 text-center",
  bottom: "top-full left-1/2 -translate-x-1/2 text-center",
};
