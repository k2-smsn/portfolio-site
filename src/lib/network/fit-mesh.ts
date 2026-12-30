import { buildMesh, type GrownMesh } from "./build-mesh";
import type { Area, NetworkSettings, Random } from "./network-types";

// A mesh and the screen it was built for.
export interface BuiltMesh {
  mesh: GrownMesh;
  area: Area;
}

// Keeps the mesh for a screen of about the same size and builds a new one for a screen that changed a lot. So the mesh
// does not change shape when the address bar of a phone slides in and out.
export function fitMesh(built: BuiltMesh | null, area: Area, settings: NetworkSettings, random: Random): BuiltMesh {
  if (built && isSimilar(built.area, area, settings.rebuildShare)) return built;
  return { mesh: buildMesh(area, settings, random), area };
}

function isSimilar(a: Area, b: Area, share: number): boolean {
  return Math.abs(a.width - b.width) <= a.width * share && Math.abs(a.height - b.height) <= a.height * share;
}
