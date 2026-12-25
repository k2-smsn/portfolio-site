import { labelSide, type LabelSide } from "@/lib/graph/graph-math";
import type { LinkNode, PlacedNeighbour, SnippetNode, TreeNode } from "@/lib/graph/graph-types";
import { NodeMarker } from "./NodeMarker";

type NeighbourProps = {
  node: TreeNode;
  placed: PlacedNeighbour;
  onSelect: (id: string) => void;
  measureCard: (element: HTMLButtonElement | null) => void;
};

// The parent or a child of the node in the centre. A snippet is a card below the centre panel that shows its title and
// explanation, so nothing is hidden until hover. Any other node is a marker with its name on the far side from the
// centre. Choosing a node moves it into the centre. A link is a plain link that opens its page in a new tab instead.
export function NeighbourNode({ node, placed, onSelect, measureCard }: NeighbourProps) {
  if (node.kind === "snippet") return <SnippetCard node={node} onSelect={onSelect} measure={measureCard} />;
  if (node.kind === "link") return <LinkMarker node={node} placed={placed} />;
  return <ChoiceMarker node={node} placed={placed} onSelect={onSelect} />;
}

// SNIPPET CARD
// A small cousin of the centre panel, centred on the node's point. Its size is fixed in rem, so every card has the
// same shape at any text size, and the layout keeps room for it by measuring one. Hovering or focusing it lifts it a
// little to hint that it opens. With reduced motion the lift happens at once. The explanation is cut off after seven
// lines, in case a long one would not fit.
function SnippetCard({
  node,
  onSelect,
  measure,
}: {
  node: SnippetNode;
  onSelect: (id: string) => void;
  measure: (element: HTMLButtonElement | null) => void;
}) {
  return (
    <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2">
      <button
        ref={measure}
        type="button"
        onClick={() => onSelect(node.id)}
        className="flex h-44 w-72 cursor-pointer flex-col gap-2 rounded-xl border border-smoke/25 bg-ink-raised p-4 text-left shadow-lg shadow-black/20 transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 focus-visible:-translate-y-1 focus-visible:shadow-xl focus-visible:shadow-black/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke motion-reduce:transition-none"
      >
        <span className="text-sm leading-snug font-medium">
          <span className="sr-only">Open </span>
          {node.label}
        </span>
        <span className="line-clamp-7 text-xs leading-snug text-smoke/70">{node.snippet.explanation}</span>
      </button>
    </span>
  );
}

// MARKER NODES

function LinkMarker({ node, placed }: { node: LinkNode; placed: PlacedNeighbour }) {
  return (
    <a href={node.href} target="_blank" rel="noopener noreferrer" className={HIT_AREA}>
      <MarkerContent node={node} placed={placed} />
    </a>
  );
}

function ChoiceMarker({ node, placed, onSelect }: { node: TreeNode; placed: PlacedNeighbour; onSelect: (id: string) => void }) {
  return (
    <button type="button" onClick={() => onSelect(node.id)} className={`${HIT_AREA} cursor-pointer`}>
      <MarkerContent node={node} placed={placed} />
    </button>
  );
}

function MarkerContent({ node, placed }: { node: TreeNode; placed: PlacedNeighbour }) {
  return (
    <>
      <NodeMarker node={node} isParent={placed.isParent} grow />
      <Label side={labelSide(placed.labelAngle)} lift={placed.labelLift ?? 0}>
        <span className={`halo text-sm leading-snug ${placed.isParent ? "text-smoke/70" : "font-medium"}`}>
          <span className="sr-only">{actionWord(node, placed.isParent)}</span>
          {node.label}
        </span>
        {node.kind === "link" && <span className="sr-only"> (opens in a new tab)</span>}
      </Label>
    </>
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

// A label beside its node is raised by `lift` pixels when the layout moves it clear of the panel.
function Label({ side, lift, children }: { side: LabelSide; lift: number; children: React.ReactNode }) {
  return (
    <span
      className={`absolute flex w-44 flex-col gap-1 ${LABEL_PLACE[side]}`}
      style={lift > 0 ? { top: `calc(50% - ${lift}px)` } : undefined}
    >
      {children}
    </span>
  );
}
