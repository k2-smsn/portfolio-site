import Link from "next/link";
import type { ProjectView } from "@/lib/projects/project-types";
import { PILL_BUTTON } from "../project-details/pill-button";
import { ProjectLinks } from "../project-details/ProjectLinks";
import { ProjectPicture } from "../project-details/ProjectPicture";
import { StackTags } from "../project-details/StackTags";
import { ExploreButton } from "./ExploreButton";

// The projects section: one panel per project with its screenshot, summary, the tools it is built with, and links to
// its code, its live site and its node in the graph. The screenshot sits beside the text on a wide screen and above
// it on a narrow one. A link below the panels leads to the page of all projects.
export function ProjectsSection({ projects }: { projects: ProjectView[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto w-[min(56rem,calc(100vw-2rem))] pt-16 pb-28">
      <h2 id="projects-title" className="halo mb-6 w-fit text-3xl font-semibold tracking-tight">
        Projects
      </h2>
      <ul className="flex flex-col gap-8">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectPanel project={project} />
          </li>
        ))}
      </ul>
      <AllProjectsLink />
    </section>
  );
}

function ProjectPanel({ project }: { project: ProjectView }) {
  return (
    <article
      aria-labelledby={`project-${project.id}`}
      className="grid gap-6 rounded-xl border border-smoke/25 bg-ink-raised p-5 shadow-2xl shadow-black/25 md:grid-cols-[1.1fr_1fr] md:p-6"
    >
      <ProjectPicture src={project.screenshot} alt={`Screenshot of ${project.title}`} frame="aspect-[16/10]" />
      <div className="flex flex-col gap-4">
        <h3 id={`project-${project.id}`} className="text-2xl font-semibold tracking-tight">
          {project.title}
        </h3>
        <p className="text-sm leading-relaxed text-smoke/80">{project.summary}</p>
        <StackTags stack={project.stack} />
        <ProjectLinks title={project.title} links={project.links}>
          <ExploreButton projectId={project.id} title={project.title} className={PILL_BUTTON} />
        </ProjectLinks>
      </div>
    </article>
  );
}

// The solid background keeps lines of the web from passing behind the words.
function AllProjectsLink() {
  return (
    <div className="mt-12 flex justify-center">
      <Link href="/projects/" className={`${PILL_BUTTON} bg-ink-raised`}>
        View all projects
      </Link>
    </div>
  );
}
