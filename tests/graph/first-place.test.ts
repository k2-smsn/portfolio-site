import { describe, expect, it } from "vitest";
import { firstPlaceCss, firstPlaceRules, type PlaceRule } from "../../src/lib/graph/first-place";
import { graphSettings, scaleToText } from "../../src/lib/graph/graph-settings";
import { buildGraphTree, neighbourhoodOf, ROOT_ID } from "../../src/lib/graph/graph-tree";
import type { Point, Size } from "../../src/lib/graph/graph-types";
import { layoutFocus } from "../../src/lib/graph/layout-focus";
import { loadProjects } from "../../src/lib/projects/load-projects";

const neighbours = neighbourhoodOf(buildGraphTree(loadProjects(), "Ada"), ROOT_ID);
const rules = firstPlaceRules(neighbours);

// Windows of phones, tablets, laptops and desktops on which the text is at its smallest or its largest size.
const WINDOWS: Size[] = [
  [320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [667, 375], [844, 390], [768, 1024], [820, 1180], [912, 1368],
  [1024, 600], [1024, 768], [1280, 650], [1366, 650], [1440, 900], [1440, 1000], [1600, 900], [1920, 940], [1920, 980], [1920, 1080], [2560, 1440],
].map(([width, height]) => ({ width: width!, height: height! }));

describe("firstPlaceRules", () => {
  it.each(WINDOWS)("puts the panel where the layout does on $width by $height", (window) => {
    const [first, laidOut] = [firstCentre(window), layoutCentre(window)];
    expect(Math.abs(first.x - laidOut.x)).toBeLessThan(1);
    expect(Math.abs(first.y - laidOut.y)).toBeLessThan(1);
  });

  it("has a rule for even the narrowest screen", () => {
    expect(rules[0]!.from.width).toBeLessThanOrEqual(240);
    expect(rules[0]!.from.height).toBe(0);
  });
});

describe("firstPlaceCss", () => {
  it("gives every rule its own screen size and grid tracks", () => {
    const lines = firstPlaceCss(neighbours).split("\n");
    expect(lines).toHaveLength(rules.length);
    expect(lines[0]).toMatch(/^@media \(min-width: \d+px\) and \(min-height: \d+px\) \{ \.first-place \{ grid-template: minmax\(16\.0px, 1fr\) auto minmax/);
  });
});

// The root font size from `globals.css`.
function textSizeOn({ width, height }: Size): number {
  return Math.min(22, Math.max(16, Math.min(0.0155 * width, 0.033 * height - 7.7)));
}

function screenIn(window: Size): Size {
  return { width: window.width, height: window.height - 3 * textSizeOn(window) };
}

function panelIn(window: Size): Size {
  const textSize = textSizeOn(window);
  return { width: Math.min(30 * textSize, window.width - 2 * textSize), height: 14.4 * textSize };
}

function layoutCentre(window: Size): Point {
  return layoutFocus(neighbours, screenIn(window), panelIn(window), scaleToText(graphSettings, textSizeOn(window))).centre;
}

// Where the grid puts the middle of the panel, worked out the way a browser does.
function firstCentre(window: Size): Point {
  const { room } = lastMatch(window);
  const [screen, panel] = [screenIn(window), panelIn(window)];
  return {
    x: trackBefore(screen.width - panel.width, room.left, room.right) + panel.width / 2,
    y: trackBefore(screen.height - panel.height, room.above, room.below) + panel.height / 2,
  };
}

function lastMatch(window: Size): PlaceRule {
  return rules.filter(({ from }) => from.width <= window.width && from.height <= window.height).at(-1)!;
}

// The size of the first of two tracks that share the space left, neither smaller than its least size.
function trackBefore(space: number, least: number, leastAfter: number): number {
  if (space / 2 < leastAfter) return Math.max(least, space - leastAfter);
  return Math.max(least, space / 2);
}
