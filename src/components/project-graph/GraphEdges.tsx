import { AnimatePresence, motion } from "motion/react";
import { nodeOf } from "@/lib/graph/graph-tree";
import type { FocusLayout, GraphTree, Point } from "@/lib/graph/graph-types";
import { distanceBetween } from "@/lib/network/network-math";
import { colourOf, NODE_COLOUR, type ColourKey } from "./node-colours";

type EdgesProps = {
  tree: GraphTree;
  focusId: string;
  layout: FocusLayout;
  calm: boolean;
};

// `toColour` is the colour of the node at the line's far end, which the pulses that travel to it take.
type Line = { key: string; from: Point; to: Point; look: keyof typeof LOOKS; toColour: ColourKey };

// The lines of the graph: from the focus to each ring node, and thinner ones from each ring node to its
// satellites. A line is known by the two nodes it joins, so a line that is still drawn after the focus moves keeps
// going and its ends glide with the nodes, even when it changes from a satellite line to a ring line. New lines grow
// out of their parent end and old ones shrink back into it. Small pulses travel along the ring lines like requests
// through a system, out from the centre to the children and in from the parent. A pulse takes the colour of the
// node it travels to. With reduced motion the lines change at once and no pulses run.
export function GraphEdges({ tree, focusId, layout, calm }: EdgesProps) {
  const colourAt = (id: string) => colourOf(nodeOf(tree, id));
  const ring = ringLines(focusId, layout, colourAt);
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <AnimatePresence>
        {[...ring, ...satelliteLines(layout, colourAt)].map((line) => (
          <EdgeLine key={line.key} line={line} calm={calm} />
        ))}
      </AnimatePresence>
      {!calm && ring.map((line, index) => <Pulse key={pulseKey(line)} line={line} order={index} />)}
    </svg>
  );
}

type ColourAt = (id: string) => ColourKey;

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

// A parent's line runs from the parent into the centre, so its pulses travel inward.
function ringLines(focusId: string, { centre, neighbours }: FocusLayout, colourAt: ColourAt): Line[] {
  return neighbours.map((node) => ({
    key: pairKey(focusId, node.id),
    from: node.isParent ? node : centre,
    to: node.isParent ? centre : node,
    look: node.isParent ? "parent" : "child",
    toColour: colourAt(node.isParent ? focusId : node.id),
  }));
}

function satelliteLines({ neighbours, satellites }: FocusLayout, colourAt: ColourAt): Line[] {
  return satellites.map((satellite) => ({
    key: pairKey(satellite.ownerId, satellite.id),
    from: neighbours.find((node) => node.id === satellite.ownerId)!,
    to: satellite,
    look: "satellite",
    toColour: colourAt(satellite.id),
  }));
}

// A pulse runs along its line's resting position, so it is drawn again whenever the focus or the layout changes.
function pulseKey({ key, from, to }: Line): string {
  return `${key}@${Math.round(from.x)},${Math.round(from.y)},${Math.round(to.x)},${Math.round(to.y)}`;
}

const LOOKS = {
  child: { width: 2.5, opacity: 0.75, dash: undefined },
  parent: { width: 2, opacity: 0.5, dash: "6 6" },
  satellite: { width: 1.25, opacity: 0.4, dash: undefined },
};

const GLIDE = { type: "spring", stiffness: 110, damping: 20 } as const;

function EdgeLine({ line, calm }: { line: Line; calm: boolean }) {
  const look = LOOKS[line.look];
  const collapsed = { x1: line.from.x, y1: line.from.y, x2: line.from.x, y2: line.from.y, opacity: 0 };
  return (
    <motion.line
      className="stroke-smoke"
      strokeDasharray={look.dash}
      initial={collapsed}
      animate={{ x1: line.from.x, y1: line.from.y, x2: line.to.x, y2: line.to.y, opacity: look.opacity, strokeWidth: look.width }}
      exit={{ ...collapsed, transition: { duration: calm ? 0 : 0.25 } }}
      transition={calm ? { duration: 0 } : GLIDE}
    />
  );
}

// PULSES
// A pulse runs the length of its line, then rests out of sight before the next run. The browser animates it on its
// own with SVG animation, so it costs no script on any frame. Every line has the same pulse speed, and each line
// starts at a different point of the cycle so the pulses do not march in step.
const PULSE_SPEED = 110;
const PULSE_REST = 1.4;

function Pulse({ line, order }: { line: Line; order: number }) {
  const { from, to } = line;
  const travel = Math.max(0.5, distanceBetween(from, to) / PULSE_SPEED);
  const cycle = travel + PULSE_REST;
  const moving = (travel / cycle).toFixed(3);
  const begin = `${-((order * 0.61) % cycle).toFixed(2)}s`;
  return (
    <circle r={3.5} className={NODE_COLOUR[line.toColour].pulse} opacity={0}>
      <animateMotion
        path={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
        dur={`${cycle}s`}
        begin={begin}
        repeatCount="indefinite"
        keyPoints="0;1;1"
        keyTimes={`0;${moving};1`}
        calcMode="linear"
      />
      <animate
        attributeName="opacity"
        values="0;0.9;0.9;0;0"
        keyTimes={`0;0.08;${(Number(moving) * 0.85).toFixed(3)};${moving};1`}
        dur={`${cycle}s`}
        begin={begin}
        repeatCount="indefinite"
      />
    </circle>
  );
}
