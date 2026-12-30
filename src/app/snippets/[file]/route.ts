import { loadProjects } from "@/lib/projects/load-projects";
import { loadSnippetCode } from "@/lib/projects/load-snippet-code";
import { snippetCodeFile } from "@/lib/projects/snippet-code";

// One file for each project with the highlighted code of its snippets, such as `/snippets/org-events.json`. The graph
// loads it when the project is opened. The files are made once, while the site is built, and no other name is answered.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { file: string }[] {
  return loadProjects().map(({ id }) => ({ file: snippetCodeFile(id) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }): Promise<Response> {
  return Response.json(await loadSnippetCode(projectIdIn((await params).file)));
}

function projectIdIn(file: string): string {
  return file.replace(/\.json$/, "");
}
