import type { GraphSettings } from "./graph-settings";
import type { PlacedNeighbour, PlacedSatellite } from "./graph-types";
import { nudge } from "./nudge";

// SATELLITES
// Each ring node's children fan out round the direction that points away from the centre, so they sit one level
// further out than the node itself. Each satellite's label sits on a spoke from its satellite, so the labels fan
// out like the satellites do and neighbours do not run into each other.
export function placeSatellites(
  ring: PlacedNeighbour[],
  satelliteIds: Record<string, string[]>,
  settings: GraphSettings,
): PlacedSatellite[] {
  return ring.flatMap((owner) => {
    const ids = satelliteIds[owner.id] ?? [];
    const spread = Math.min(settings.satelliteMaxSpread, (ids.length - 1) * settings.satelliteStep);
    return ids.map((id, index) => {
      const even = ids.length === 1 ? owner.angle : owner.angle - spread / 2 + (index / (ids.length - 1)) * spread;
      const angle = even + nudge(id, "satellite") * settings.satelliteJitter;
      const distance = settings.satelliteDistance * (1 + nudge(id, "distance") * settings.distanceJitter);
      const x = owner.x + Math.cos(angle) * distance;
      const y = owner.y + Math.sin(angle) * distance;
      return { id, ownerId: owner.id, x, y, angle, labelAngle: spreadLabel(angle, owner.angle, spread) };
    });
  });
}

// The most a fan's labels are spread beyond its satellites, and the widest they spread, a half circle.
const MAX_LABEL_SPREAD = 3;
const LABEL_FAN = Math.PI;

// A satellite's label points along a spoke turned further from the middle of the fan than the satellite itself, so
// the labels fan out across up to a half circle. A narrow fan of two is spread up to three times, which puts the
// labels apart, and a wide fan only a little, which keeps the outer labels from turning back towards the panel.
function spreadLabel(angle: number, middle: number, spread: number): number {
  const turn = Math.atan2(Math.sin(angle - middle), Math.cos(angle - middle));
  const factor = spread > 0 ? Math.min(MAX_LABEL_SPREAD, LABEL_FAN / spread) : 1;
  return middle + turn * factor;
}
