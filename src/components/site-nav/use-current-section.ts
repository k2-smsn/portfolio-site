import { useEffect, useState } from "react";
import { currentSection, SECTIONS, type SectionId, type SectionTop } from "@/lib/sections";

// The section being read, kept up to date as the page scrolls or the screen resizes. The positions are read at most
// once a frame.
export function useCurrentSection(): SectionId {
  const [current, setCurrent] = useState<SectionId>(SECTIONS[0].id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCurrent(readCurrentSection()));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return current;
}

// The reading line sits a third of the way down the screen.
const READING_LINE_SHARE = 1 / 3;

function readCurrentSection(): SectionId {
  return currentSection(sectionTops(), window.innerHeight * READING_LINE_SHARE, isAtBottom());
}

function sectionTops(): SectionTop[] {
  return SECTIONS.map(({ id }) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top ?? Infinity }));
}

// A pixel of slack, since a scrolled page can stop a fraction short of its full height.
function isAtBottom(): boolean {
  return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
}
