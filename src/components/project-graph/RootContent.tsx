import type { RootNode } from "@/lib/graph/graph-types";
import { site } from "@/lib/site";

// The owner's panel: the name and headline, a short bio, the skills as tags, then the ways to reach the owner and
// the résumé.
export function RootContent({ node }: { node: RootNode }) {
  return (
    <div className="flex flex-col items-center gap-4 pt-1">
      <Heading name={node.label} />
      <Bio />
      <SkillTags />
      <ContactLinks />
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

function Bio() {
  return <p className="text-sm leading-relaxed text-smoke/75">{site.bio}</p>;
}

function SkillTags() {
  return (
    <ul aria-label="Skills" className="flex flex-wrap justify-center gap-1.5">
      {site.skills.map((skill) => (
        <li key={skill} className="rounded-md bg-slate-blue-deep/70 px-2 py-0.5 font-mono text-xs text-smoke/75">
          {skill}
        </li>
      ))}
    </ul>
  );
}

// The email shows as text as well as a link, so it can be copied by a reader with no mail app set up. Everything
// sits on one row where it fits, which keeps the panel short enough for the ring below it to stay on screen.
function ContactLinks() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
      <a href={`mailto:${site.email}`} className={`text-sm text-smoke/80 ${LINK}`}>
        {site.email}
      </a>
      <div className="flex items-center gap-2">
        <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" className={BUTTON}>
          GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={site.resumePath} target="_blank" rel="noopener noreferrer" className={BUTTON}>
          Résumé
          <span className="sr-only"> (opens the PDF in a new tab)</span>
        </a>
        <a href={site.resumePath} download className={`px-2 text-xs text-smoke/60 ${LINK}`}>
          Download
          <span className="sr-only"> the résumé</span>
        </a>
      </div>
    </div>
  );
}
