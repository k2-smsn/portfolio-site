import type { CatalogueEntry } from "@/lib/projects/project-types";
import { ProjectLinks } from "../project-details/ProjectLinks";
import { ProjectPicture } from "../project-details/ProjectPicture";
import { StackTags } from "../project-details/StackTags";

// Every project as a card, 3 to a row on a wide screen, 2 on a tablet and 1 on a phone. Rows fill from the top, and a
// last row with fewer cards is centred. The cards of a row are equally tall, with their links lined up along the bottom.
// The pictures sit in a flat frame, which keeps the cards short.
export function ProjectCatalogue({ entries }: { entries: CatalogueEntry[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-4">
      {entries.map((entry) => (
        <li key={entry.id} className={CARD_WIDTH}>
          <ProjectCard entry={entry} />
        </li>
      ))}
    </ul>
  );
}

// A row's width less its gaps, shared equally between its cards.
const CARD_WIDTH = "w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]";

function ProjectCard({ entry }: { entry: CatalogueEntry }) {
  return (
    <article
      aria-labelledby={`project-${entry.id}`}
      className="flex h-full flex-col gap-3 rounded-xl border border-smoke/25 bg-ink-raised p-3"
    >
      <ProjectPicture src={entry.picture.src} alt={entry.picture.alt} frame="aspect-[16/7]" />
      <h2 id={`project-${entry.id}`} className="text-lg font-semibold tracking-tight">
        {entry.title}
      </h2>
      <p className="text-sm leading-normal text-smoke/80">{entry.summary}</p>
      <StackTags stack={entry.stack} />
      <ProjectLinks title={entry.title} links={entry.links} />
    </article>
  );
}
