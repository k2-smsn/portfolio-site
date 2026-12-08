"use client";

import { HiOutlineShare } from "react-icons/hi2";
import { projectNodeId } from "@/lib/graph/graph-tree";
import { requestGraphFocus } from "../project-graph/graph-focus-request";

// Opens the project's node in the graph at the top of the page. When the project is not open yet, the graph scrolls
// the page up to it and moves keyboard focus into the project's panel. When it already is, the page is scrolled up
// here, since the graph has nothing to change.
export function ExploreButton({ projectId, title, className }: { projectId: string; title: string; className: string }) {
  return (
    <button type="button" onClick={() => explore(projectId)} className={`${className} cursor-pointer`}>
      <HiOutlineShare aria-hidden="true" className="size-4" />
      Explore in graph
      <span className="sr-only">: {title}</span>
    </button>
  );
}

function explore(projectId: string): void {
  window.scrollTo({ top: 0 });
  requestGraphFocus(projectNodeId(projectId));
}
