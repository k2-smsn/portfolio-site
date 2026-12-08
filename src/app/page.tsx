import { BackgroundNetwork } from "@/components/background-network/BackgroundNetwork";
import { site } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <BackgroundNetwork />
      <main className="relative flex h-full flex-col items-center justify-center gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{site.name}</h1>
        <p className="text-smoke/70">{site.headline}</p>
      </main>
    </>
  );
}
