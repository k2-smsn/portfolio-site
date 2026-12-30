import * as m from "motion/react-m";
import { useCallback, useEffect, useRef } from "react";
import type { BranchNode, ProjectNode, SnippetNode, TreeNode } from "@/lib/graph/graph-types";
import { panelLook } from "./panel-look";
import { RootContent } from "./RootContent";
import { SnippetBody } from "./SnippetBody";

type FocusPanelProps = {
  node: TreeNode;
  measure: (element: HTMLDivElement | null) => void;
};

// The node in focus, opened up to show its content in a panel centred on the node's point. It is drawn once the focus has
// moved, since the first panel is part of the page, see `FirstPanel.tsx`. Then the page goes back to the top, where the
// graph and a picture taller than the screen start, and the panel takes keyboard focus, so a keyboard reader carries on
// inside it. The jump back is instant, even where the page scrolls smoothly to a section, so the new panel is in place at
// once.
export function FocusPanel({ node, measure }: FocusPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      panelRef.current = element;
      measure(element);
    },
    [measure],
  );
  useFocusOnArrival(panelRef);

  return (
    <m.div
      ref={ref}
      role="region"
      aria-label={node.label}
      tabIndex={-1}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 outline-none ${panelLook(node.kind)}`}
    >
      <PanelContent node={node} />
    </m.div>
  );
}

function PanelContent({ node }: { node: TreeNode }) {
  switch (node.kind) {
    case "root":
      return <RootContent name={node.label} />;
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
  return <SnippetBody node={node} />;
}

function useFocusOnArrival(ref: React.RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    ref.current?.focus({ preventScroll: true });
  }, [ref]);
}
