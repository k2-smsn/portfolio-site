import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { neighbourhoodOf, nodeOf } from "@/lib/graph/graph-tree";
import type { FocusLayout, GraphTree, PlacedNeighbour, PlacedSatellite, Point, Size } from "@/lib/graph/graph-types";
import { graphSettings, scaleToText } from "@/lib/graph/graph-settings";
import { layoutFocus } from "@/lib/graph/layout-focus";
import { site } from "@/lib/site";
import { FocusPanel } from "./FocusPanel";
import { GraphEdges } from "./GraphEdges";
import { NeighbourNode } from "./NeighbourNode";
import { SatelliteNode } from "./SatelliteNode";
import { useElementSize } from "./use-element-size";

type GraphViewProps = {
  tree: GraphTree;
  focusId: string;
  onSelect: (id: string) => void;
  moved: boolean;
};

// The graph across the whole screen, built around the node in focus. The focus sits in the middle as a panel with
// its content, its parent and children sit in a ring around it, and their own children sit beside them as small
// satellites. Snippets are cards in a row below the panel instead, and the parent makes way for them. Every node is
// placed by its id, so a node that is on screen before and after a change of focus glides from its old place to its
// new one: the chosen node moves into the centre, the old centre moves out to the ring, and satellites of the
// chosen node move in to become its ring. The graph is drawn once the screen is measured, which happens only in the
// browser. A fixed element that fills the screen below the navigation bar does the measuring, so the graph area
// itself can grow taller than the screen on a short one, such as a phone held sideways, and the page scrolls down
// to the rest. The page text grows with the screen, so the room kept for labels is read again each time the screen
// is measured.
export function GraphView({ tree, focusId, onSelect, moved }: GraphViewProps) {
  const [screenRef, viewport] = useElementSize<HTMLDivElement>();
  const [measurePanel, panel] = useElementSize<HTMLDivElement>();
  const [measureCard, card] = useElementSize<HTMLButtonElement>();
  const calm = useReducedMotion() ?? false;
  const layout =
    viewport &&
    layoutFocus(neighbourhoodOf(tree, focusId), viewport, panel ?? FIRST_PANEL, scaleToText(graphSettings, pageTextSize()), card ?? FIRST_CARD);

  return (
    <div className="relative w-full overflow-hidden" style={{ height: layout?.height ?? "calc(100dvh - var(--nav-height))" }}>
      <div ref={screenRef} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-(--nav-height) bottom-0" />
      <h1 className="sr-only">
        {site.name}, {site.headline}
      </h1>
      {layout && <GraphEdges tree={tree} focusId={focusId} layout={layout} calm={calm} />}
      {layout && (
        <AnimatePresence>
          {placedNodes(focusId, layout).map((item) => (
            <NodeShell key={item.id} at={item.at} enterFrom={item.enterFrom} calm={calm}>
              {item.role === "focus" && (
                <FocusPanel key="focus" node={nodeOf(tree, item.id)} measure={measurePanel} takeFocus={moved} />
              )}
              {item.role === "ring" && (
                <NeighbourNode
                  key="ring"
                  node={nodeOf(tree, item.id)}
                  placed={item.placed}
                  onSelect={onSelect}
                  measureCard={measureCard}
                />
              )}
              {item.role === "satellite" && (
                <SatelliteNode key="satellite" node={nodeOf(tree, item.id)} placed={item.placed} onSelect={onSelect} />
              )}
            </NodeShell>
          ))}
        </AnimatePresence>
      )}
      <Hint atRoot={focusId === tree.rootId} />
    </div>
  );
}

// The text size of the page in pixels, which the labels and hit areas are sized from.
function pageTextSize(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize);
}

// Sizes to place the ring around before the first panel and the first card are measured. Every card is drawn at the
// same size, so measuring one gives the size of all of them.
const FIRST_PANEL: Size = { width: 360, height: 140 };
const FIRST_CARD: Size = { width: 330, height: 220 };

type PlacedItem = { id: string; at: Point; enterFrom: Point } & (
  | { role: "focus" }
  | { role: "ring"; placed: PlacedNeighbour }
  | { role: "satellite"; placed: PlacedSatellite }
);

// The focus first, so the keyboard reaches its content before the ring, and the ring before the satellites. A new
// ring node grows out of the centre and a new satellite out of its owner.
function placedNodes(focusId: string, { centre, neighbours, satellites }: FocusLayout): PlacedItem[] {
  return [
    { id: focusId, at: centre, enterFrom: centre, role: "focus" },
    ...neighbours.map((node): PlacedItem => ({ id: node.id, at: node, enterFrom: centre, role: "ring", placed: node })),
    ...satellites.map((node): PlacedItem => ({
      id: node.id,
      at: node,
      enterFrom: neighbours.find((owner) => owner.id === node.ownerId) ?? centre,
      role: "satellite",
      placed: node,
    })),
  ];
}

// A zero-size anchor that glides to a node's point. A node new to the screen grows out of the node it hangs from,
// and a node that leaves fades away where it is. With reduced motion nodes move at once and only fade.
function NodeShell({ at, enterFrom, calm, children }: { at: Point; enterFrom: Point; calm: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      className="absolute top-0 left-0 h-0 w-0"
      initial={{ x: enterFrom.x, y: enterFrom.y, opacity: 0 }}
      animate={{ x: at.x, y: at.y, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={calm ? { duration: 0, opacity: { duration: 0.25 } } : { type: "spring", stiffness: 110, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

// The hint sits at the bottom of the graph area: the bottom of the screen, or below the last node when the page scrolls.
function Hint({ atRoot }: { atRoot: boolean }) {
  return (
    <p className="halo pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-center text-xs tracking-wide whitespace-nowrap text-smoke/55">
      {atRoot ? "Choose a project to open it" : "The ringed node or Esc goes back"}
    </p>
  );
}
