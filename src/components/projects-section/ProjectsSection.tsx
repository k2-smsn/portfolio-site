import { HiOutlineArrowTopRightOnSquare } from "react-icons/hi2";
import { SiGithub } from "react-icons/si";
import type { ProjectView } from "@/lib/projects/project-types";
import { ExploreButton } from "./ExploreButton";

// The projects section: one panel per project with its screenshot, summary, the tools it is built with, and links to
// its code, its live site and its node in the graph. The screenshot sits beside the text on a wide screen and above
// it on a narrow one.
export function ProjectsSection({ projects }: { projects: ProjectView[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto w-[min(56rem,calc(100vw-2rem))] pt-16 pb-28">
      <h2 id="projects-title" className="halo mb-6 text-3xl font-semibold tracking-tight">
        Projects
      </h2>
      <ul className="flex flex-col gap-8">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectPanel project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const BUTTON =
  "inline-flex items-center gap-2 rounded-full border border-smoke/30 px-4 py-1.5 text-sm text-smoke/85 transition-colors hover:border-smoke/60 hover:text-smoke focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke";

function ProjectPanel({ project }: { project: ProjectView }) {
  return (
    <article
      aria-labelledby={`project-${project.id}`}
      className="grid gap-6 rounded-xl border border-smoke/25 bg-slate-blue/90 p-5 shadow-2xl shadow-black/25 backdrop-blur-sm md:grid-cols-[1.1fr_1fr] md:p-6"
    >
      <Screenshot project={project} />
      <div className="flex flex-col gap-4">
        <h3 id={`project-${project.id}`} className="text-2xl font-semibold tracking-tight">
          {project.title}
        </h3>
        <p className="text-sm leading-relaxed text-smoke/80">{project.summary}</p>
        <StackTags stack={project.stack} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

// The top of the screenshot is kept when it is cut to the frame, since that is where an app's page starts. The site is
// a static export, so a plain image is used: the image component would only serve the same file.
function Screenshot({ project }: { project: ProjectView }) {
  return (
    <img
      src={project.screenshot}
      alt={`Screenshot of ${project.title}`}
      loading="lazy"
      className="aspect-[16/10] w-full rounded-lg border border-smoke/15 object-cover object-top"
    />
  );
}

function StackTags({ stack }: { stack: string[] }) {
  return (
    <ul aria-label="Built with" className="flex flex-wrap gap-1.5">
      {stack.map((tool) => (
        <li key={tool} className="rounded-md bg-slate-blue-deep/70 px-2 py-0.5 font-mono text-xs text-smoke/75">
          {tool}
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({ project }: { project: ProjectView }) {
  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-1">
      <a href={project.links.github} target="_blank" rel="noopener noreferrer" className={BUTTON}>
        <SiGithub aria-hidden="true" className="size-4" />
        GitHub
        <span className="sr-only"> repository of {project.title} (opens in a new tab)</span>
      </a>
      <a href={project.links.live} target="_blank" rel="noopener noreferrer" className={BUTTON}>
        <HiOutlineArrowTopRightOnSquare aria-hidden="true" className="size-4" />
        Live site
        <span className="sr-only"> of {project.title} (opens in a new tab)</span>
      </a>
      <ExploreButton projectId={project.id} title={project.title} className={BUTTON} />
    </div>
  );
}
