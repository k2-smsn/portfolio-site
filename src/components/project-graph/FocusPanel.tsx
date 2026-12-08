import { motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import type { BranchNode, ProjectNode, SnippetNode, TreeNode } from "@/lib/graph/graph-types";
import { RootContent } from "./RootContent";
import { SnippetBody } from "./SnippetBody";

type FocusPanelProps = {
  node: TreeNode;
  measure: (element: HTMLDivElement | null) => void;
  takeFocus: boolean;
};

// The node in focus, opened up to show its content in a panel centred on the node's point. When the focus moves to
// it from another node, the page goes back to the top, where the graph and a picture taller than the screen start,
// and the panel takes keyboard focus, so a keyboard reader carries on inside it. The jump back is instant, even where
// the page scrolls smoothly to a section, so the new panel is in place at once.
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
      <PanelContent node={node} />
    </motion.div>
  );
}

// A snippet's panel is wide and nearly as tall as the screen, so its code has room. The code scrolls inside it. On a
// short screen, such as a phone held sideways, the panel keeps at least 26rem, so the code still shows, and the
// page scrolls instead.
const PANEL_SIZE: Record<TreeNode["kind"], string> = {
  root: "w-[min(30rem,calc(100vw-2rem))] items-center text-center",
  project: "w-[min(26rem,calc(100vw-2rem))]",
  branch: "w-[min(24rem,calc(100vw-2rem))] items-center text-center",
  link: "w-[min(24rem,calc(100vw-2rem))]",
  snippet: "w-[min(56rem,calc(100vw-2rem))] max-h-[max(calc(100dvh_-_var(--nav-height)_-_12rem),26rem)]",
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
    if (!takeFocus) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    ref.current?.focus({ preventScroll: true });
  }, [ref, takeFocus]);
}
