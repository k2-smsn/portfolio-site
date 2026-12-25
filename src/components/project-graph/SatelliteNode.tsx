import type { PlacedSatellite, TreeNode } from "@/lib/graph/graph-types";
import { NodeMarker } from "./NodeMarker";

type SatelliteProps = {
  node: TreeNode;
  placed: PlacedSatellite;
  onSelect: (id: string) => void;
};

// A child of a ring node, drawn small and faint beside it so the graph shows one level more than the ring. Its
// name is small too and brightens on hover. Choosing it moves the focus straight to it, and a link opens its page
// in a new tab. The name sits just beyond the satellite, straight out along the spoke from its ring node. The
// marker comes after the name, so the patch behind the name does not cover it.
export function SatelliteNode({ node, placed, onSelect }: SatelliteProps) {
  const content = (
    <>
      <span
        className={`halo absolute w-max max-w-28 px-1 text-xs leading-tight text-smoke/60 transition-colors group-hover:text-smoke group-focus-visible:text-smoke ${textAlign(placed.labelAngle)}`}
        style={onSpoke(placed.labelAngle)}
      >
        <span className="sr-only">{node.kind === "link" ? "" : "Open "}</span>
        {node.label}
        {node.kind === "link" && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
      <NodeMarker node={node} small grow />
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

// A square of 48 pixels round the satellite's point. Satellites sit close together, so their hit areas are smaller
// than a ring node's.
const HIT_AREA =
  "group absolute -top-6 -left-6 h-12 w-12 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-smoke";

// How far the label starts from the satellite's point, in pixels: clear of the largest satellite while it is grown
// on hover.
const LABEL_GAP = 20;

// Puts the label's nearest edge on the spoke, `LABEL_GAP` beyond the point. The shift moves the label by its own size,
// so straight right it starts at the gap, straight up it ends there, and on a slant it sits on the corner between.
function onSpoke(angle: number): React.CSSProperties {
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  return {
    left: `calc(50% + ${x * LABEL_GAP}px)`,
    top: `calc(50% + ${y * LABEL_GAP}px)`,
    transform: `translate(${-50 * (1 - x)}%, ${-50 * (1 - y)}%)`,
  };
}

// A label that reaches out to one side lines its words up on the side nearest the satellite.
function textAlign(angle: number): string {
  const x = Math.cos(angle);
  if (x > 0.35) return "text-left";
  if (x < -0.35) return "text-right";
  return "text-center";
}
