"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildGraphTree, nodeOf } from "@/lib/graph/graph-tree";
import type { GraphTree } from "@/lib/graph/graph-types";
import type { ProjectView } from "@/lib/projects/project-types";
import { site } from "@/lib/site";
import { useGraphFocusRequests } from "./graph-focus-request";
import { GraphView } from "./GraphView";

// The projects as one graph to explore, one node at a time. The owner's node is in focus first. Choosing a node
// moves the focus to it, and Escape moves it back to the parent while the graph is on screen. Other parts of the page
// can ask for a node to be opened, such as a project in the projects section.
export function ProjectGraph({ projects }: { projects: ProjectView[] }) {
  const tree = useMemo(() => buildGraphTree(projects, site.name), [projects]);
  const [focus, setFocus] = useState({ id: tree.rootId, moved: false });
  const select = useCallback((id: string) => setFocus({ id, moved: true }), []);
  const areaRef = useRef<HTMLDivElement>(null);
  useEscapeToParent(tree, focus.id, select, areaRef);
  useGraphFocusRequests(select);

  return (
    <div ref={areaRef}>
      <GraphView tree={tree} focusId={focus.id} onSelect={select} moved={focus.moved} />
    </div>
  );
}

function useEscapeToParent(
  tree: GraphTree,
  focusId: string,
  select: (id: string) => void,
  areaRef: React.RefObject<HTMLDivElement | null>,
): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const parentId = nodeOf(tree, focusId).parentId;
      if (event.key === "Escape" && parentId && coversMiddle(areaRef.current)) select(parentId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tree, focusId, select, areaRef]);
}

// The graph counts as on screen while it reaches across the middle of the screen, so Escape does nothing while a
// reader is in another section.
function coversMiddle(element: HTMLElement | null): boolean {
  if (!element) return false;
  const { top, bottom } = element.getBoundingClientRect();
  const middle = window.innerHeight / 2;
  return top <= middle && bottom >= middle;
}
