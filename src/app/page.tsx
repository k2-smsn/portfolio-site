import { BackgroundNetwork } from "@/components/background-network/BackgroundNetwork";
import { SnippetPreview } from "@/components/snippet-preview/SnippetPreview";
import { loadProjects } from "@/lib/projects/load-projects";
import { site } from "@/lib/site";

// The projects are checked and their code highlighted while the site is built, so bad project data fails the build.
export default async function HomePage() {
  const projects = await loadProjects();

  return (
    <>
      <BackgroundNetwork />
      <main className="relative flex h-full flex-col items-center justify-center gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{site.name}</h1>
        <p className="text-smoke/70">{site.headline}</p>
      </main>
      <SnippetPreview projects={projects} />
    </>
  );
}
