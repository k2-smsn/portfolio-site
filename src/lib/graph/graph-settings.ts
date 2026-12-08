// GRAPH SETTINGS
// Every number that changes how the graph around the node in focus is laid out. Sizes are in screen pixels.

export const graphSettings = {
  // How far a neighbour keeps from the edge of the centre panel, and the least distance from the panel's middle,
  // so neighbours of a small panel still spread out.
  ringGap: 72,
  minRingRadius: 190,
  // Room kept around each neighbour for its node and label, so none is cut off at the edge of the screen.
  nodeRoom: 70,
  // The space kept clear along every edge of the screen.
  margin: 16,
  // On a screen too narrow for the ring, neighbours go above and below the panel instead: the parent above, the
  // children in rows below, each column this wide and each row this tall.
  stackColumn: 120,
  stackRow: 96,
  // Each node is nudged off its even place by a fixed amount worked out from its id, so the graph looks placed by
  // hand but every node is in the same spot each time. A ring node turns by up to `angleJitter` radians, never
  // more than a quarter of the space between slots, and moves outward by up to `distanceJitter` of its distance.
  angleJitter: 0.21,
  distanceJitter: 0.15,
  // Satellites are the children of a ring node, fanned out on its far side from the centre. They sit
  // `satelliteDistance` from it, give or take `distanceJitter`, `satelliteStep` radians apart, across at most
  // `satelliteMaxSpread`, each turned by up to `satelliteJitter`.
  satelliteDistance: 110,
  satelliteStep: 0.62,
  satelliteMaxSpread: 2.5,
  satelliteJitter: 0.1,
  // The reach of the line from the cursor to the nearest node.
  cursorReach: 320,
};

export type GraphSettings = typeof graphSettings;
