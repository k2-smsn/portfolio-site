"use client";

import { useEffect, useMemo, useState } from "react";
import { buildGraphTree, nodeOf } from "@/lib/graph/graph-tree";
import type { GraphTree } from "@/lib/graph/graph-types";
import type { ProjectView } from "@/lib/projects/project-types";
import { site } from "@/lib/site";
import { GraphView } from "./GraphView";

// The projects as one graph to explore, one node at a time. The owner's node is in focus first. Choosing a node
// moves the focus to it, and Escape moves it back to the parent.
export function ProjectGraph({ projects }: { projects: ProjectView[] }) {
  const tree = useMemo(() => buildGraphTree(projects, site.name), [projects]);
  const [focus, setFocus] = useState({ id: tree.rootId, moved: false });
  const select = (id: string) => setFocus({ id, moved: true });
  useEscapeToParent(tree, focus.id, select);

  return <GraphView tree={tree} focusId={focus.id} onSelect={select} moved={focus.moved} />;
}

function useEscapeToParent(tree: GraphTree, focusId: string, select: (id: string) => void): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const parentId = nodeOf(tree, focusId).parentId;
      if (event.key === "Escape" && parentId) select(parentId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tree, focusId, select]);
}
