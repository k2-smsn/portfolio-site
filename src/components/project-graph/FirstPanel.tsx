import { firstPlaceCss } from "@/lib/graph/first-place";
import { buildGraphTree, neighbourhoodOf } from "@/lib/graph/graph-tree";
import type { ProjectView } from "@/lib/projects/project-types";
import { site } from "@/lib/site";
import { panelLook } from "./panel-look";
import { RootContent } from "./RootContent";

// The owner's panel as part of the page itself, so a visitor can read it before any script has run. It stays the owner's
// panel until another node is opened. `GraphView.tsx` puts it in a grid with the class `first-place`, and the style sheet
// here gives that grid its tracks. It is worked out while the site is built, so it follows the projects and their names.
export function FirstPanel({ projects }: { projects: ProjectView[] }) {
  return (
    <>
      <style>{firstPlaceCss(neighbourhoodOfRoot(projects))}</style>
      <div role="region" aria-label={site.name} className={panelLook("root")}>
        <RootContent name={site.name} />
      </div>
    </>
  );
}

function neighbourhoodOfRoot(projects: ProjectView[]) {
  const tree = buildGraphTree(projects, site.name);
  return neighbourhoodOf(tree, tree.rootId);
}
