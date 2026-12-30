import type { GraphSettings } from "./graph-settings";
import type { PlacedNeighbour, PlacedSatellite, Size } from "./graph-types";

// SHARED LAYOUT TYPES
// What the files that place the nodes pass to each other. Positions are relative to the middle of the panel until the
// picture is fitted to the screen.

// The neighbours drawn as cards, and the size every card is drawn at.
export type Cards = { ids: Set<string>; size: Size };

// Everything the placing, the fit checks and the fitting to the screen need besides the nodes.
export type Frame = { panel: Size; viewport: Size; cards: Cards; settings: GraphSettings; labels: Record<string, string> };

// The room between each edge of the panel and the same edge of the screen.
export type Room = { left: number; right: number; above: number; below: number };

// A stacked picture keeps only half a column across for each node, since the stack's columns are set to hold its
// labels side by side.
export type Placed = { neighbours: PlacedNeighbour[]; satellites: PlacedSatellite[]; stacked: boolean };

// One way to draw the picture, and the check that says whether it fits the screen.
export type LayoutOption = { placed: Placed; fits: (placed: Placed, frame: Frame) => boolean };
