import type { RootNode } from "@/lib/graph/graph-types";
import { site } from "@/lib/site";

// The owner's panel: the name and headline, a one-line intro and the résumé. The about paragraph, skills and contact
// details are in the about section further down the page, which keeps this panel short and leaves the ring below it
// room.
export function RootContent({ node }: { node: RootNode }) {
  return (
    <div className="flex flex-col items-center gap-4 pt-1">
      <Heading name={node.label} />
      <Intro />
      <ResumeLinks />
    </div>
  );
}

const LINK =
  "underline-offset-4 hover:text-smoke hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke";

const BUTTON =
  "rounded-full border border-smoke/30 px-4 py-1.5 text-sm text-smoke/85 transition-colors hover:border-smoke/60 hover:text-smoke focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke";

function Heading({ name }: { name: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-3xl font-semibold tracking-tight">{name}</p>
      <p className="text-smoke/70">{site.headline}</p>
    </div>
  );
}

function Intro() {
  return <p className="text-sm leading-relaxed text-smoke/75">{site.intro}</p>;
}

function ResumeLinks() {
  return (
    <div className="flex items-center gap-2">
      <a href={site.resumePath} target="_blank" rel="noopener noreferrer" className={BUTTON}>
        Résumé
        <span className="sr-only"> (opens the PDF in a new tab)</span>
      </a>
      <a href={site.resumePath} download className={`px-2 text-xs text-smoke/60 ${LINK}`}>
        Download
        <span className="sr-only"> the résumé</span>
      </a>
    </div>
  );
}
