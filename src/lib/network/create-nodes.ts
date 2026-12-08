import { bandMargin, clearBand, placeBeside } from "./clear-band";
import type { Area, NetworkNode, NetworkSettings, Point, Random } from "./network-types";

// New nodes start anywhere on the left and right sides, clear of the band down the middle, and drift in a random
// direction at a random cruising speed.
export function createNodes(count: number, area: Area, settings: NetworkSettings, random: Random): NetworkNode[] {
  return Array.from({ length: count }, () => ({
    ...randomPosition(area, settings, random),
    ...randomVelocity(settings, random),
  }));
}

function randomPosition(area: Area, settings: NetworkSettings, random: Random): Point {
  const band = clearBand(area, settings);
  return { x: placeBeside(random(), area, band, bandMargin(band, settings)), y: random() * area.height };
}

function randomVelocity(settings: NetworkSettings, random: Random): { vx: number; vy: number } {
  const angle = random() * 2 * Math.PI;
  const speed = settings.minSpeed + random() * (settings.maxSpeed - settings.minSpeed);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}
