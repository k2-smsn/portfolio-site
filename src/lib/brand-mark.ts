import { readFile } from "node:fs/promises";
import { join } from "node:path";

// THE SITE'S MARK
// The browser tab icon in `src/app/icon.svg` is also drawn on the home screen icon and the link preview image, so
// all three show the same picture. Those images are made while the site is built, which is why the file can be read
// from disk here.
export async function brandMarkDataUri(): Promise<string> {
  const svg = await readMark();
  return toDataUri(svg);
}

const MARK_PATH = join(process.cwd(), "src", "app", "icon.svg");

async function readMark(): Promise<string> {
  return readFile(MARK_PATH, "utf8");
}

function toDataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
