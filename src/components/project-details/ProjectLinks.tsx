import type { IconType } from "react-icons";
import { HiOutlineArrowTopRightOnSquare } from "react-icons/hi2";
import { SiGithub } from "react-icons/si";
import type { CatalogueEntry } from "@/lib/projects/project-types";
import { PILL_BUTTON } from "./pill-button";

// A project's links in a row: its code, its live site, then any other button given as children. A link the project
// does not have is left out.
export function ProjectLinks({ title, links, children }: Pick<CatalogueEntry, "title" | "links"> & { children?: React.ReactNode }) {
  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-1">
      {links.github && <OutsideLink href={links.github} Icon={SiGithub} label="GitHub" detail={`repository of ${title}`} />}
      {links.live && (
        <OutsideLink href={links.live} Icon={HiOutlineArrowTopRightOnSquare} label="Live site" detail={`of ${title}`} />
      )}
      {children}
    </div>
  );
}

// The detail is read out by screen readers only, so links with the same label can be told apart.
function OutsideLink({ href, Icon, label, detail }: { href: string; Icon: IconType; label: string; detail: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={PILL_BUTTON}>
      <Icon aria-hidden="true" className="size-4" />
      {label}
      <span className="sr-only"> {detail} (opens in a new tab)</span>
    </a>
  );
}
