import type { Metadata } from "next";
import Link from "next/link";
import { BackgroundNetwork } from "@/components/background-network/BackgroundNetwork";
import { site } from "@/lib/site";

// The page shown for an address the site does not have. It keeps the look of the site, with the background web
// behind it, and leads back to the home page. The static export writes it as `404.html`.
export const metadata: Metadata = {
  title: `Page not found | ${site.name}`,
};

export default function NotFound() {
  return (
    <>
      <BackgroundNetwork />
      <main className="relative grid min-h-dvh place-items-center px-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <p className="halo text-xs font-semibold tracking-[0.18em] text-smoke/60 uppercase">404</p>
          <h1 className="halo text-4xl font-semibold tracking-tight">Page not found</h1>
          <p className="halo max-w-md text-lg leading-relaxed text-smoke/75">
            There is nothing at this address. The home page leads to all of the projects.
          </p>
          <Link
            href="/"
            className="rounded-full border border-smoke/30 bg-ink-raised px-5 py-2.5 text-sm font-medium hover:border-smoke/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke"
          >
            Back to the home page
          </Link>
        </div>
      </main>
    </>
  );
}
