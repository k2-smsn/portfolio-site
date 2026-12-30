import type { TreeNode } from "@/lib/graph/graph-types";

// The Tailwind classes of a centre panel, without the ones that place it. The panel that is part of the page and the ones
// the graph draws share them, so they look the same.
export function panelLook(kind: TreeNode["kind"]): string {
  return `flex flex-col gap-4 rounded-xl border border-smoke/25 bg-ink-raised p-6 shadow-2xl shadow-black/25 ${PANEL_SIZE[kind]}`;
}

// A snippet's panel is wide and nearly as tall as the screen, so its code has room. The code scrolls inside it. On a
// short screen, such as a phone held sideways, the panel keeps at least 26rem, so the code still shows, and the
// page scrolls instead.
const PANEL_SIZE: Record<TreeNode["kind"], string> = {
  root: "w-[min(30rem,calc(100vw-2rem))] items-center text-center",
  project: "w-[min(26rem,calc(100vw-2rem))]",
  branch: "w-[min(24rem,calc(100vw-2rem))] items-center text-center",
  link: "w-[min(24rem,calc(100vw-2rem))]",
  snippet: "w-[min(56rem,calc(100vw-2rem))] max-h-[max(calc(100dvh_-_var(--nav-height)_-_12rem),26rem)]",
};
