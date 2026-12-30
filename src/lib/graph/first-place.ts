import { graphSettings, scaleToText } from "./graph-settings";
import type { Neighbours, Size } from "./graph-types";
import { roomAroundPanel } from "./layout-focus";
import type { Room } from "./layout-types";

// FIRST PLACE
// The owner's panel is part of the page itself, so it shows before any script has run. It has to stand where the layout
// will put it, or it would jump once the graph is drawn. The layout puts the panel in the middle of the screen, unless
// the nodes around it need more room on one side. Grid tracks follow the same rule: the ones on either side of the panel
// share the space that is left, and none gets smaller than the room it has to hold. So the layout is asked for that room
// while the site is built, and each screen size from which it changes becomes a rule of the style sheet.
// The text is at its smallest or its largest size on most screens, and the rules are worked out for those two. Between
// them the panel is up to 20 pixels off on some windows, until the graph is drawn and puts it right.

export type PlaceRule = { from: Size; room: Room };

// The style sheet for the grid with the class `first-place`, which holds the panel in its middle cell.
export function firstPlaceCss(neighbours: Neighbours): string {
  return firstPlaceRules(neighbours).map(cssOf).join("\n");
}

// Later rules win where more than one fits the screen. The rules for large text come last, and the ones for taller
// screens after the ones for lower screens.
export function firstPlaceRules(neighbours: Neighbours): PlaceRule[] {
  return TEXT_RANGES.flatMap((range) => {
    const roomOn = (window: Size) => roomInWindow(neighbours, window, range.textSize);
    const heights = changes(range.heights, (height) => roomOn({ width: range.widths.to, height }));
    return heights.flatMap(({ at: height }) =>
      changes(range.widths, (width) => roomOn({ width, height })).map(({ at: width, room }) => ({ from: { width, height }, room })),
    );
  });
}

type Range = { from: number; to: number };

// The windows on which the text has one size, which follows from the root font size in `src/app/globals.css`. Past the end
// of a range the room does not change any more. Small text goes with a low or a narrow window, where the satellites never
// fit, so its rules hold at every height.
const TEXT_RANGES: { textSize: number; widths: Range; heights: Range }[] = [
  { textSize: 16, widths: { from: 240, to: 1920 }, heights: { from: 0, to: 0 } },
  { textSize: 22, widths: { from: 1420, to: 1920 }, heights: { from: 900, to: 1300 } },
];

// The sizes in a range from which the room is another than it was before, starting with the first size.
function changes({ from, to }: Range, roomAt: (size: number) => Room): { at: number; room: Room }[] {
  const all = Array.from({ length: to - from + 1 }, (_, index) => ({ at: from + index, room: roomAt(from + index) }));
  return all.filter(({ room }, index) => index === 0 || !isSameRoom(room, all[index - 1]!.room));
}

function isSameRoom(a: Room, b: Room): boolean {
  return (Object.keys(a) as (keyof Room)[]).every((side) => Math.abs(a[side] - b[side]) < 0.5);
}

// The panel's width is the one in `panel-look.ts`, and its height is the one its text gives it on all but the narrowest
// phones. The room hardly depends on the height.
const PANEL_IN_TEXT_SIZES: Size = { width: 30, height: 14.4 };
const NAV_IN_TEXT_SIZES = 3;

function roomInWindow(neighbours: Neighbours, window: Size, textSize: number): Room {
  const screen = { width: window.width, height: window.height - NAV_IN_TEXT_SIZES * textSize };
  const panel = {
    width: Math.min(PANEL_IN_TEXT_SIZES.width * textSize, window.width - 2 * textSize),
    height: PANEL_IN_TEXT_SIZES.height * textSize,
  };
  return roomAroundPanel(neighbours, screen, panel, scaleToText(graphSettings, textSize));
}

function cssOf({ from, room }: PlaceRule): string {
  const rows = `${track(room.above)} auto ${track(room.below)}`;
  const columns = `${track(room.left)} auto ${track(room.right)}`;
  return `@media (min-width: ${from.width}px) and (min-height: ${from.height}px) { .first-place { grid-template: ${rows} / ${columns}; } }`;
}

function track(room: number): string {
  return `minmax(${room.toFixed(1)}px, 1fr)`;
}
