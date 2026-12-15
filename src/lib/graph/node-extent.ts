import { labelSide } from "./graph-math";
import type { GraphSettings, LabelSettings } from "./graph-settings";
import type { PlacedNeighbour, PlacedSatellite, Point } from "./graph-types";

// NODE EXTENT
// Where a node's label sits and how far a node reaches from its point on each side, its label included, so the
// layout can keep the whole picture on the screen and labels clear of what is around them. A label's size is worked
// out from its text: the words are wrapped at the number of characters that fit on a line, which gives the number of
// lines and, for a single line, how wide it is.

export type Extent = { left: number; right: number; up: number; down: number };

// A box in the same coordinates as the nodes.
export type Box = { left: number; right: number; top: number; bottom: number };

type TextBox = { width: number; height: number };

export function neighbourExtent(node: PlacedNeighbour, label: string, settings: GraphSettings): Extent {
  return extentAround(node, neighbourLabelBox(node, label, settings), settings.nodeReach);
}

export function satelliteExtent(node: PlacedSatellite, label: string, settings: GraphSettings): Extent {
  return extentAround(node, satelliteLabelBox(node, label, settings), settings.satelliteReach);
}

// A ring node's label sits beside it, above it or below it, on the side its label angle points to, just outside the
// node's hit area. Beside, it is centred on the node, less its lift, which raises it.
export function neighbourLabelBox(node: PlacedNeighbour, label: string, settings: GraphSettings): Box {
  const { width, height } = textBox(label, settings.nodeLabel);
  const reach = settings.nodeReach;
  const middle = node.y - (node.labelLift ?? 0);
  switch (labelSide(node.labelAngle)) {
    case "right":
      return { left: node.x + reach, right: node.x + reach + width, top: middle - height / 2, bottom: middle + height / 2 };
    case "left":
      return { left: node.x - reach - width, right: node.x - reach, top: middle - height / 2, bottom: middle + height / 2 };
    case "bottom":
      return { left: node.x - width / 2, right: node.x + width / 2, top: node.y + reach, bottom: node.y + reach + height };
    case "top":
      return { left: node.x - width / 2, right: node.x + width / 2, top: node.y - reach - height, bottom: node.y - reach };
  }
}

// The box a node and its label take up together.
export function boxAround(node: Point, extent: Extent): Box {
  return { left: node.x - extent.left, right: node.x + extent.right, top: node.y - extent.up, bottom: node.y + extent.down };
}

export function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

// A satellite's label starts a gap out along the spoke its label angle points to and is shifted by its own size, so
// straight right it starts at the gap, straight up it ends there, and on a slant it sits on the corner between.
function satelliteLabelBox(node: PlacedSatellite, label: string, settings: GraphSettings): Box {
  const { width, height } = textBox(label, settings.satelliteLabel);
  const gap = settings.satelliteLabel.gap;
  const x = Math.cos(node.labelAngle);
  const y = Math.sin(node.labelAngle);
  const left = node.x + gap * x - (width * (1 - x)) / 2;
  const top = node.y + gap * y - (height * (1 - y)) / 2;
  return { left, right: left + width, top, bottom: top + height };
}

// The node's own reach is the least on every side, and the label may take it further.
function extentAround(node: Point, label: Box, reach: number): Extent {
  return {
    left: Math.max(reach, node.x - label.left),
    right: Math.max(reach, label.right - node.x),
    up: Math.max(reach, node.y - label.top),
    down: Math.max(reach, label.bottom - node.y),
  };
}

// TEXT SIZE

// A label of one line is as wide as its characters, and a longer one fills the label's full width.
export function textBox(label: string, settings: LabelSettings): TextBox {
  const lines = lineCount(label, settings.charsPerLine);
  const width = lines > 1 ? settings.width : (settings.width * Math.min(label.length, settings.charsPerLine)) / settings.charsPerLine;
  return { width, height: lines * settings.lineHeight };
}

type Wrap = { lines: number; used: number };

// The words go on the line in turn, and a word that does not fit starts the next one. A word longer than a whole
// line takes as many lines as it fills.
export function lineCount(text: string, charsPerLine: number): number {
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  return words.reduce((wrap, word) => addWord(wrap, word.length, charsPerLine), { lines: 1, used: 0 }).lines;
}

function addWord({ lines, used }: Wrap, length: number, charsPerLine: number): Wrap {
  const onSameLine = used === 0 ? length : used + 1 + length;
  if (onSameLine <= charsPerLine) return { lines, used: onSameLine };
  const startsLine = used === 0 ? 0 : 1;
  const extraLines = Math.ceil(length / charsPerLine) - 1;
  return { lines: lines + startsLine + extraLines, used: length - extraLines * charsPerLine };
}
