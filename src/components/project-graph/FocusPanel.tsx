import { motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import type { BranchNode, ProjectNode, RootNode, SnippetNode, TreeNode } from "@/lib/graph/graph-types";
import { site } from "@/lib/site";
import { NodeMarker } from "./NodeMarker";
import { SnippetBody } from "./SnippetBody";

type FocusPanelProps = {
  node: TreeNode;
  measure: (element: HTMLDivElement | null) => void;
  takeFocus: boolean;
};

// The node in focus, opened up to show its content in a panel centred on the node's point. Its marker sits on the
// panel's top edge, so the panel reads as the node grown large. When the focus moves to it from another node, the
// panel takes keyboard focus, so a keyboard reader carries on inside it.
export function FocusPanel({ node, measure, takeFocus }: FocusPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      panelRef.current = element;
      measure(element);
    },
    [measure],
  );
  useFocusOnArrival(panelRef, takeFocus);

  return (
    <motion.div
      ref={ref}
      role="region"
      aria-label={node.label}
      tabIndex={-1}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-xl border border-smoke/25 bg-slate-blue/90 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm outline-none ${PANEL_SIZE[node.kind]}`}
    >
      <span className="absolute top-0 left-1/2 h-0 w-0">
        <NodeMarker kind={node.kind} />
      </span>
      <PanelContent node={node} />
    </motion.div>
  );
}

// A snippet's panel is wide and nearly as tall as the screen, so its code has room. The code scrolls inside it.
const PANEL_SIZE: Record<TreeNode["kind"], string> = {
  root: "w-[min(26rem,calc(100vw-2rem))] items-center text-center",
  project: "w-[min(24rem,calc(100vw-2rem))]",
  branch: "w-[min(20rem,calc(100vw-2rem))] items-center text-center",
  link: "w-[min(20rem,calc(100vw-2rem))]",
  snippet: "w-[min(46rem,calc(100vw-2rem))] max-h-[calc(100dvh-12rem)]",
};

function PanelContent({ node }: { node: TreeNode }) {
  switch (node.kind) {
    case "root":
      return <RootContent node={node} />;
    case "project":
      return <ProjectContent node={node} />;
    case "branch":
      return <BranchContent node={node} />;
    case "snippet":
      return <SnippetContent node={node} />;
    case "link":
      return null;
  }
}

const EYEBROW = "text-[0.7rem] font-semibold tracking-[0.18em] text-smoke/55 uppercase";

function RootContent({ node }: { node: RootNode }) {
  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <p className="text-3xl font-semibold tracking-tight">{node.label}</p>
      <p className="text-smoke/70">{site.headline}</p>
    </div>
  );
}

function ProjectContent({ node }: { node: ProjectNode }) {
  return (
    <div className="flex flex-col gap-2 pt-1">
      <p className={EYEBROW}>Project</p>
      <h2 className="text-2xl font-semibold tracking-tight">{node.label}</h2>
      <p className="text-sm leading-relaxed text-smoke/75">{node.summary}</p>
    </div>
  );
}

function BranchContent({ node }: { node: BranchNode }) {
  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <p className={EYEBROW}>{node.projectTitle}</p>
      <h2 className="text-xl font-semibold tracking-tight">{node.label}</h2>
      <p className="text-sm text-smoke/65">Pick a snippet to read its code.</p>
    </div>
  );
}

function SnippetContent({ node }: { node: SnippetNode }) {
  return <SnippetBody snippet={node.snippet} branchLabel={node.branchLabel} />;
}

function useFocusOnArrival(ref: React.RefObject<HTMLDivElement | null>, takeFocus: boolean): void {
  useEffect(() => {
    if (takeFocus) ref.current?.focus({ preventScroll: true });
  }, [ref, takeFocus]);
}
