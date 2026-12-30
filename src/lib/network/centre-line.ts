import type { LineTurn } from "./network-types";

// THE CENTRE LINE
// The turns of the line that the whole mesh is built around, in order. They are shares of the width and the height of
// the screen, so the line is in the same place on every visit and every screen. It comes in from outside the left side,
// far enough down to clear the bar at the top of the page, and leaves below the bottom near the right corner. Both ends
// are well outside, so they never show. On its way it keeps clear of the project nodes in the opening view of the graph,
// on a phone and on a desktop. It can pass behind the name of a project, where the mesh fades out. The last number of
// each turn is its depth, from 0 for far away to 1 for near.
export const centreLine: LineTurn[] = [
  { x: -0.24, y: 0.165, depth: 0.45 },
  { x: -0.005, y: 0.222, depth: 0.5 },
  { x: 0.04, y: 0.314, depth: 0.67 },
  { x: 0.092, y: 0.288, depth: 0.77 },
  { x: 0.167, y: 0.275, depth: 0.79 },
  { x: 0.225, y: 0.379, depth: 0.7 },
  { x: 0.271, y: 0.466, depth: 0.65 },
  { x: 0.327, y: 0.525, depth: 0.61 },
  { x: 0.392, y: 0.548, depth: 0.47 },
  { x: 0.461, y: 0.599, depth: 0.35 },
  { x: 0.528, y: 0.626, depth: 0.27 },
  { x: 0.592, y: 0.608, depth: 0.33 },
  { x: 0.648, y: 0.56, depth: 0.55 },
  { x: 0.715, y: 0.552, depth: 0.68 },
  { x: 0.777, y: 0.623, depth: 0.78 },
  { x: 0.828, y: 0.67, depth: 0.83 },
  { x: 0.841, y: 0.785, depth: 0.45 },
  { x: 0.884, y: 0.894, depth: 0.42 },
  { x: 0.925, y: 0.965, depth: 0.52 },
  { x: 1.02, y: 1.25, depth: 0.63 },
];
