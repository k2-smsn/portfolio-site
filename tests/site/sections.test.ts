import { describe, expect, it } from "vitest";
import { currentSection, type SectionTop } from "../../src/lib/sections";

function tops(home: number, about: number, projects: number): SectionTop[] {
  return [
    { id: "home", top: home },
    { id: "about", top: about },
    { id: "projects", top: projects },
  ];
}

describe("currentSection", () => {
  it("is the first section at the top of the page", () => {
    expect(currentSection(tops(0, 900, 1800), 300, false)).toBe("home");
  });

  it("is the last section whose top has passed the reading line", () => {
    expect(currentSection(tops(-900, 200, 1100), 300, false)).toBe("about");
    expect(currentSection(tops(-1800, -700, 250), 300, false)).toBe("projects");
  });

  it("keeps a section current until the next one reaches the line", () => {
    expect(currentSection(tops(-900, 200, 301), 300, false)).toBe("about");
  });

  it("is the first section when none has reached the line", () => {
    expect(currentSection(tops(400, 1300, 2200), 300, false)).toBe("home");
  });

  it("is the last section at the bottom of the page, even when its top is below the line", () => {
    expect(currentSection(tops(-1200, -300, 500), 300, true)).toBe("projects");
  });
});
