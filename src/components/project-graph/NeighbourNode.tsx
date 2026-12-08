import { labelSide, type LabelSide } from "@/lib/graph/graph-math";
import type { PlacedNeighbour, TreeNode } from "@/lib/graph/graph-types";
import { NodeMarker } from "./NodeMarker";

type NeighbourProps = {
  node: TreeNode;
  placed: PlacedNeighbour;
  onSelect: (id: string) => void;
};

// A node in the ring around the centre: a marker with its name on the far side from the centre. Choosing it moves
// it into the centre. A link is a plain link that opens its page in a new tab instead. Hovering or focusing a
// snippet shows its one-sentence explanation under the name, as a preview before its code is opened.
export function NeighbourNode({ node, placed, onSelect }: NeighbourProps) {
  const side = labelSide(placed.labelAngle);
  const content = (
    <>
      <NodeMarker kind={node.kind} isParent={placed.isParent} grow />
      <Label side={side}>
        <span className={`text-sm leading-snug ${placed.isParent ? "text-smoke/70" : "font-medium"}`}>
          <span className="sr-only">{actionWord(node, placed.isParent)}</span>
          {node.label}
        </span>
        {node.kind === "snippet" && (
          <span className="hidden text-xs leading-snug text-smoke/65 group-hover:block group-focus-visible:block">
            {node.snippet.explanation}
          </span>
        )}
        {node.kind === "link" && <span className="sr-only"> (opens in a new tab)</span>}
      </Label>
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

// A square of 84 pixels round the node's point, wide enough for the parent's second ring, so the label starts
// outside it. The label is inside the hit area, so it can be clicked too.
const HIT_AREA =
  "group absolute -top-10.5 -left-10.5 h-21 w-21 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke";

function actionWord(node: TreeNode, isParent: boolean): string {
  if (node.kind === "link") return "";
  return isParent ? "Back to " : "Open ";
}

const LABEL_PLACE: Record<LabelSide, string> = {
  right: "left-full top-1/2 -translate-y-1/2 pl-1 text-left items-start",
  left: "right-full top-1/2 -translate-y-1/2 pr-1 text-right items-end",
  top: "bottom-full left-1/2 -translate-x-1/2 pb-0.5 text-center items-center",
  bottom: "top-full left-1/2 -translate-x-1/2 pt-0.5 text-center items-center",
};

function Label({ side, children }: { side: LabelSide; children: React.ReactNode }) {
  return <span className={`halo absolute flex w-44 flex-col gap-1 ${LABEL_PLACE[side]}`}>{children}</span>;
}
