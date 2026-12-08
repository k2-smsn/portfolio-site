"use client";

import { SECTIONS, type SectionId } from "@/lib/sections";
import { site } from "@/lib/site";
import { useCurrentSection } from "./use-current-section";

// The bar fixed along the top of the screen: the owner's name, which leads back to the top, and a link to each
// section and to the résumé. The link of the section being read is marked as the current one. On a narrow screen the
// name is left out, so the links keep one row.
export function SiteNav() {
  const current = useCurrentSection();
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-(--nav-height) border-b border-smoke/10 bg-slate-blue/80 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-full max-w-6xl items-center justify-center px-4 sm:justify-between">
        <a href="#home" className={`hidden text-sm font-semibold tracking-tight sm:block ${FOCUS}`}>
          {site.name}
        </a>
        <ul className="flex items-center gap-1">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <SectionLink id={section.id} label={section.label} isCurrent={section.id === current} />
            </li>
          ))}
          <li>
            <a href={site.resumePath} target="_blank" rel="noopener noreferrer" className={`${ITEM} text-smoke/70`}>
              Résumé
              <span className="sr-only"> (opens the PDF in a new tab)</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

const FOCUS = "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke";

const ITEM = `block px-3 py-1.5 text-sm transition-colors hover:text-smoke ${FOCUS}`;

function SectionLink({ id, label, isCurrent }: { id: SectionId; label: string; isCurrent: boolean }) {
  return (
    <a
      href={`#${id}`}
      aria-current={isCurrent ? "location" : undefined}
      className={`${ITEM} ${isCurrent ? "bg-smoke/10 text-smoke" : "text-smoke/70"}`}
    >
      {label}
    </a>
  );
}
