// PAGE SECTIONS
// The sections of the page in order, by the id of their element and the name the navigation bar gives them.

export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

// Where a section is on the screen: the distance of its top edge from the top of the screen, in pixels.
export type SectionTop = { id: SectionId; top: number };

// The section being read is the last one whose top edge has passed the reading line, a line a little way down the
// screen. Before any section reaches it, the first is current. Once the page is scrolled to the bottom, the last
// section is current, even if it is too short for its top to reach the line.
export function currentSection(tops: SectionTop[], readingLine: number, atBottom: boolean): SectionId {
  if (atBottom) return tops[tops.length - 1]!.id;
  const passed = tops.filter((section) => section.top <= readingLine);
  return (passed[passed.length - 1] ?? tops[0]!).id;
}
