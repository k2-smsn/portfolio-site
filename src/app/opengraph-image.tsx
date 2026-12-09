import { ImageResponse } from "next/og";
import { brandMarkDataUri } from "@/lib/brand-mark";
import { site } from "@/lib/site";

// The picture shown when a link to the site is shared in a chat or on social media: the mark beside the owner's
// name and headline, on the black of the page. It is drawn into a PNG while the site is built.
export const alt = `${site.name}, ${site.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The static export needs every image route to be made once, while the site is built.
export const dynamic = "force-static";

const INK = "#000000";
const SMOKE = "#f2f2ef";

export default async function OpenGraphImage() {
  const mark = await brandMarkDataUri();
  return new ImageResponse(<PreviewCard mark={mark} />, size);
}

function PreviewCard({ mark }: { mark: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 72,
        padding: "0 96px",
        background: INK,
        color: SMOKE,
      }}
    >
      <img src={mark} width={260} height={260} alt="" />
      <PreviewText />
    </div>
  );
}

function PreviewText() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 680 }}>
      <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>{site.name}</div>
      <div style={{ fontSize: 36, opacity: 0.85 }}>{site.headline}</div>
      <div style={{ fontSize: 26, opacity: 0.6, lineHeight: 1.4 }}>
        Projects shown as a graph of their security, performance and system design.
      </div>
    </div>
  );
}
