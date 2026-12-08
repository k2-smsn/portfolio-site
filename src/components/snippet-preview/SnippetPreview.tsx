import type { BranchView, ProjectView, SnippetView } from "@/lib/projects/project-types";

// A plain list of every project and its snippet cards, drawn from the same data the project graph uses. It shows the
// content and the code colours until the graph takes its place.
export function SnippetPreview({ projects }: { projects: ProjectView[] }) {
  return (
    <section aria-label="Projects" className="relative mx-auto flex max-w-5xl flex-col gap-16 px-6 py-24">
      {projects.map((project) => (
        <ProjectPreview key={project.id} project={project} />
      ))}
    </section>
  );
}

function ProjectPreview({ project }: { project: ProjectView }) {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">{project.title}</h2>
        <p className="text-smoke/70">{project.summary}</p>
        <p className="flex gap-6 text-sm">
          <ExternalLink href={project.links.github}>GitHub</ExternalLink>
          <ExternalLink href={project.links.live}>Live site</ExternalLink>
        </p>
      </header>
      {project.branches.map((branch) => (
        <BranchPreview key={branch.key} branch={branch} />
      ))}
    </article>
  );
}

function BranchPreview({ branch }: { branch: BranchView }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold tracking-widest text-smoke/60 uppercase">{branch.label}</h3>
      <div className="grid gap-6 lg:grid-cols-2">
        {branch.snippets.map((snippet) => (
          <SnippetCard key={snippet.id} snippet={snippet} />
        ))}
      </div>
    </section>
  );
}

// The highlighted HTML is made from the project data while the site is built, never from a visitor's input.
function SnippetCard({ snippet }: { snippet: SnippetView }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-smoke/15 bg-slate-blue-deep/60 p-4">
      <h4 className="font-semibold">{snippet.title}</h4>
      <p className="text-sm leading-relaxed text-smoke/75">{snippet.explanation}</p>
      <div
        className="overflow-hidden rounded-md text-xs leading-relaxed [&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:font-mono"
        dangerouslySetInnerHTML={{ __html: snippet.html }}
      />
      <ExternalLink href={snippet.permalink} className="font-mono text-xs text-smoke/60">
        {snippet.path}#L{snippet.lines.start}-L{snippet.lines.end}
      </ExternalLink>
    </div>
  );
}

function ExternalLink({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`break-all underline-offset-4 hover:underline ${className}`}>
      {children}
    </a>
  );
}
