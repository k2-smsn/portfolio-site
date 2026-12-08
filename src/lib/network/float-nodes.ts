import type { NetworkNode, Point } from "./network-types";

// Where each node is drawn when the web floats in place. Every node circles slowly around its own position, each
// with its own pace and starting point, so the web looks like it hangs in water instead of moving in step.
// The stored nodes never change: only where they are drawn does.
export function floatNodes(nodes: NetworkNode[], seconds: number, distance: number, speed: number): NetworkNode[] {
  return nodes.map((node, index) => ({ ...node, ...floatPosition(node, index, seconds, distance, speed) }));
}

// The golden angle spreads the starting points evenly however many nodes there are, so no two neighbours by
// index start their circle together.
const GOLDEN_ANGLE = 2.399963;
const GOLDEN_RATIO_PART = 0.618034;

// Each node runs at between 0.7 and 1.3 times the base speed. Its up and down movement runs a little slower than
// its side to side movement, which turns the circle into a looser, drifting loop.
function floatPosition(node: NetworkNode, index: number, seconds: number, distance: number, speed: number): Point {
  const phase = index * GOLDEN_ANGLE;
  const pace = speed * (0.7 + 0.6 * ((index * GOLDEN_RATIO_PART) % 1));
  return {
    x: node.x + Math.sin(seconds * pace + phase) * distance,
    y: node.y + Math.cos(seconds * pace * 0.8 + phase) * distance,
  };
}
