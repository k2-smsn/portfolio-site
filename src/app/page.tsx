import { AboutSection } from "@/components/about/AboutSection";
import { BackgroundNetwork } from "@/components/background-network/BackgroundNetwork";
import { FirstPanel } from "@/components/project-graph/FirstPanel";
import { ProjectGraph } from "@/components/project-graph/ProjectGraph";
import { ProjectsSection } from "@/components/projects-section/ProjectsSection";
import { SiteNav } from "@/components/site-nav/SiteNav";
import { loadProjects } from "@/lib/projects/load-projects";

// One page in three sections under a fixed navigation bar: the project graph at the top, then the about section, then
// the projects with their screenshots. The projects are checked while the site is built, so bad project data
// fails the build.
export default function HomePage() {
  const projects = loadProjects();

  return (
    <>
      <BackgroundNetwork />
      <SiteNav />
      <main className="relative">
        <section id="home" aria-label="Project graph" className="pt-(--nav-height)">
          <ProjectGraph projects={projects} firstPanel={<FirstPanel projects={projects} />} />
        </section>
        <AboutSection />
        <ProjectsSection projects={projects} />
      </main>
    </>
  );
}
