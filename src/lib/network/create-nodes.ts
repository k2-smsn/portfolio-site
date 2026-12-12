import { bandMargin, clearBand, placeOnSide, sideOf, type Side } from "./clear-band";
import type { Area, NetworkNode, NetworkSettings, Point, Random } from "./network-types";
import { edgeInset, placeDown } from "./screen-edges";

// New nodes start at a random spot on the left or right side, clear of the band down the middle and inside the inset
// from the screen edges, and drift in a random direction at a random cruising speed. Each new node goes to the side
// that has fewer nodes so far, counting the nodes already on screen, so the two sides stay even.
export function createNodes(
  count: number,
  area: Area,
  settings: NetworkSettings,
  random: Random,
  existing: NetworkNode[] = [],
): NetworkNode[] {
  const band = clearBand(area, settings);
  const sides = balancedSides(count, existing.map((node) => sideOf(node.x, band)));
  return sides.map((side) => ({
    ...randomPosition(side, area, settings, random),
    ...randomVelocity(settings, random),
  }));
}

// The side for each new node: the one with fewer nodes so far, or the left when both have the same.
function balancedSides(count: number, existing: Side[]): Side[] {
  let left = existing.filter((side) => side === "left").length;
  let right = existing.length - left;
  return Array.from({ length: count }, () => {
    const side: Side = left <= right ? "left" : "right";
    if (side === "left") left += 1;
    else right += 1;
    return side;
  });
}

function randomPosition(side: Side, area: Area, settings: NetworkSettings, random: Random): Point {
  const band = clearBand(area, settings);
  const inset = edgeInset(area, band, settings);
  return { x: placeOnSide(side, random(), band, bandMargin(band, settings), inset), y: placeDown(random(), area, inset) };
}

function randomVelocity(settings: NetworkSettings, random: Random): { vx: number; vy: number } {
  const angle = random() * 2 * Math.PI;
  const speed = settings.minSpeed + random() * (settings.maxSpeed - settings.minSpeed);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}
