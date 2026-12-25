// GRAPH SETTINGS
// Every number that changes how the graph around the node in focus is laid out. Sizes are in screen pixels. The sizes
// of nodes and labels are given for the smallest text size and grow with the page's text, see `scaleToText`.

// A label's box: its width when full, the height of one line, and how many characters fit on a line, counted a
// little short so a label is never thought smaller than it is.
export type LabelSettings = { width: number; lineHeight: number; charsPerLine: number };

export const graphSettings = {
  // How far a neighbour keeps from the edge of the centre panel, and the least distance from the panel's middle,
  // so neighbours of a small panel still spread out.
  ringGap: 72,
  minRingRadius: 190,
  // The ring is an oval where the screen is wide enough: each neighbour sits this many times further out across the
  // screen than down it, so the graph spreads into the sides instead of running off the top and bottom. Where the
  // oval would push the satellites off the screen, the ring stays round.
  ringStretch: 1.2,
  // What a ring node takes up, so none is cut off at the edge of the screen: half its 84 pixel hit area on every side,
  // and its label beyond that. The label is 176 pixels wide after a 4 pixel gap, with lines of small text.
  nodeReach: 42,
  nodeLabel: { width: 180, lineHeight: 20, charsPerLine: 20 } satisfies LabelSettings,
  // The space kept between a raised label and the panel below it.
  labelClearance: 8,
  // The space kept clear along every edge of the screen, and the extra space kept along the bottom for the hint.
  margin: 16,
  hintRoom: 40,
  // On a screen too narrow for the ring, neighbours go above and below the panel instead: the parent above, the
  // children in rows below, each column this wide and each row this tall.
  stackColumn: 120,
  stackRow: 96,
  // Cards sit in rows below the panel on every screen: how far the first row's top edge keeps from the panel, and the
  // space kept between two cards, across and down. A card takes its own size as its room.
  cardRowGap: 40,
  cardGap: 24,
  // Each node is nudged off its even place by a fixed amount worked out from its id, so the graph looks placed by
  // hand but every node is in the same spot each time. A ring node turns by up to `angleJitter` radians, never
  // more than a quarter of the space between slots, and moves outward by up to `distanceJitter` of its distance.
  angleJitter: 0.21,
  distanceJitter: 0.15,
  // Satellites are the children of a ring node, fanned out on its far side from the centre. They sit
  // `satelliteDistance` from it, give or take `distanceJitter`, `satelliteStep` radians apart, across at most
  // `satelliteMaxSpread`, each turned by up to `satelliteJitter`.
  satelliteDistance: 140,
  satelliteStep: 0.62,
  satelliteMaxSpread: 2.5,
  satelliteJitter: 0.1,
  // What a satellite takes up: half its 48 pixel hit area on every side, and its label, which starts `gap` pixels out
  // from its point, is at most 112 pixels wide and has lines of extra small text.
  satelliteReach: 24,
  satelliteLabel: { width: 112, lineHeight: 15, charsPerLine: 14, gap: 20 } satisfies LabelSettings & { gap: number },
};

export type GraphSettings = typeof graphSettings;

// TEXT SIZE
// The page text grows with the screen, and node hit areas and labels are sized in rem, so they grow with it. Their
// sizes are given at the smallest text size and grow by the same amount here. The characters on a line stay the same,
// since the text and its box grow together, and the satellite label's gap is fixed in pixels.

// The page's smallest text size in pixels, the size the node and label sizes above are given for.
export const BASE_TEXT_SIZE = 16;

// The settings with every node and label size grown from the smallest text size to `textSize`, the page's text size
// in pixels. A text size at or below the smallest leaves them as they are.
export function scaleToText(settings: GraphSettings, textSize: number): GraphSettings {
  const scale = Math.max(1, textSize / BASE_TEXT_SIZE);
  return {
    ...settings,
    nodeReach: settings.nodeReach * scale,
    nodeLabel: scaleLabel(settings.nodeLabel, scale),
    stackColumn: settings.stackColumn * scale,
    stackRow: settings.stackRow * scale,
    satelliteReach: settings.satelliteReach * scale,
    satelliteLabel: scaleLabel(settings.satelliteLabel, scale),
  };
}

function scaleLabel<T extends LabelSettings>(label: T, scale: number): T {
  return { ...label, width: label.width * scale, lineHeight: label.lineHeight * scale };
}
