import type { LineTurn } from "./network-types";

// THE CENTRE LINE
// The turns of the line that the whole mesh is built around, in order. They are shares of the width and the height of
// the screen, so the line is in the same place on every visit and every screen. It comes in from outside the left side,
// far enough down to clear the bar at the top of the page, and leaves below the bottom near the right corner. Both ends
// are far enough outside to stay hidden when the cursor pulls the line. On its way it keeps clear of the projects and
// their names in the opening view of the graph, on a phone and on a desktop. The last number of each turn is its depth,
// from 0 for far away to 1 for near.
export const centreLine: LineTurn[] = [
  { x: -0.24, y: 0.165, depth: 0.45 },
  { x: -0.005, y: 0.222, depth: 0.5 },
  { x: 0.014, y: 0.278, depth: 0.58 },
  { x: 0.042, y: 0.318, depth: 0.68 },
  { x: 0.077, y: 0.292, depth: 0.76 },
  { x: 0.118, y: 0.285, depth: 0.82 },
  { x: 0.163, y: 0.268, depth: 0.8 },
  { x: 0.197, y: 0.322, depth: 0.74 },
  { x: 0.238, y: 0.402, depth: 0.68 },
  { x: 0.284, y: 0.492, depth: 0.64 },
  { x: 0.343, y: 0.538, depth: 0.6 },
  { x: 0.405, y: 0.551, depth: 0.44 },
  { x: 0.438, y: 0.57, depth: 0.35 },
  { x: 0.482, y: 0.617, depth: 0.32 },
  { x: 0.512, y: 0.595, depth: 0.27 },
  { x: 0.549, y: 0.63, depth: 0.24 },
  { x: 0.606, y: 0.6, depth: 0.36 },
  { x: 0.653, y: 0.555, depth: 0.57 },
  { x: 0.716, y: 0.552, depth: 0.68 },
  { x: 0.748, y: 0.582, depth: 0.73 },
  { x: 0.786, y: 0.633, depth: 0.8 },
  { x: 0.827, y: 0.663, depth: 0.85 },
  { x: 0.845, y: 0.709, depth: 0.71 },
  { x: 0.841, y: 0.784, depth: 0.45 },
  { x: 0.873, y: 0.819, depth: 0.31 },
  { x: 0.892, y: 0.914, depth: 0.42 },
  { x: 0.925, y: 0.965, depth: 0.52 },
  { x: 1.02, y: 1.25, depth: 0.63 },
];
