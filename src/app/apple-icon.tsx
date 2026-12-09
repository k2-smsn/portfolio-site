import { ImageResponse } from "next/og";
import { brandMarkDataUri } from "@/lib/brand-mark";

// The icon a phone shows when the site is saved to its home screen. Phones need a PNG, so the mark is drawn into one
// while the site is built. The square behind it is filled black, because the phone rounds the corners itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The static export needs every image route to be made once, while the site is built.
export const dynamic = "force-static";

export default async function AppleIcon() {
  const mark = await brandMarkDataUri();
  return new ImageResponse(<SquareMark mark={mark} />, size);
}

function SquareMark({ mark }: { mark: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#000000" }}>
      <img src={mark} width={size.width} height={size.height} alt="" />
    </div>
  );
}
