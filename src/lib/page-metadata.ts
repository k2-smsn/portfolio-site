import type { Metadata, ResolvedMetadata } from "next";
import { site } from "@/lib/site";

type PageDetails = {
  title: string;
  description: string;
  path: string;
  // The pictures already set by the layout around the page. The layout leaves this out, and Next.js then uses
  // `opengraph-image.tsx`.
  images?: NonNullable<ResolvedMetadata["openGraph"]>["images"];
};

// The title, description and link preview tags of one page. A page's preview tags replace the layout's as a whole
// instead of adding to them, so every page builds the full set here, its picture included.
export function pageMetadata({ title, description, path, images }: PageDetails): Metadata {
  const preview = { title, description, ...(images && { images }) };
  return {
    title,
    description,
    openGraph: { type: "website", url: path, siteName: site.name, ...preview },
    twitter: { card: "summary_large_image", ...preview },
  };
}
