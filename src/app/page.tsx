import { BackgroundNetwork } from "@/components/background-network/BackgroundNetwork";
import { ProjectGraph } from "@/components/project-graph/ProjectGraph";
import { loadProjects } from "@/lib/projects/load-projects";

// The projects are checked and their code highlighted while the site is built, so bad project data fails the build.
export default async function HomePage() {
  const projects = await loadProjects();

  return (
    <>
      <BackgroundNetwork />
      <ProjectGraph projects={projects} />
    </>
  );
}
