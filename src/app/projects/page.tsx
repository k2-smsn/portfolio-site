import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { HiOutlineArrowLeft } from "react-icons/hi2";
import { ProjectCatalogue } from "@/components/project-catalogue/ProjectCatalogue";
import { pageMetadata } from "@/lib/page-metadata";
import { loadCatalogue } from "@/lib/projects/load-catalogue";
import { site } from "@/lib/site";

// The link preview shows the same picture as the home page, read from the layout.
export async function generateMetadata(_props: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const { openGraph } = await parent;
  return pageMetadata({
    title: `All projects | ${site.name}`,
    description: `Every project by ${site.name}, with what it does, the tools it is built with and its links.`,
    path: "/projects/",
    images: openGraph?.images,
  });
}

// The page of all projects: plain cards, with no graph and no background web. The navigation bar is left out too,
// since its links lead to sections that are only on the home page. A link back to it stands at the top instead.
export default async function AllProjectsPage() {
  const entries = await loadCatalogue();

  return (
    <main className="fixed-size mx-auto max-w-[84rem] px-4 pt-12 pb-24 lg:px-8">
      <HomeLink />
      <h1 className="mt-8 mb-6 text-3xl font-semibold tracking-tight">All projects</h1>
      <ProjectCatalogue entries={entries} />
    </main>
  );
}

function HomeLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 rounded-md text-sm text-smoke/70 transition-colors hover:text-smoke focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke"
    >
      <HiOutlineArrowLeft aria-hidden="true" className="size-4" />
      Back to home
    </Link>
  );
}
