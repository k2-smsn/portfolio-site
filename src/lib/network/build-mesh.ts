import { growBranches, type Branch, type Joint } from "./grow-branches";
import type { Area, MeshLink, NetworkSettings, Random } from "./network-types";
import { lookAtDepth } from "./look-at-depth";
import { onScreen, reachOn } from "./on-screen";
import { eyeOn, intoSpace, type Eye } from "./perspective";
import { pickThreads, type Thread } from "./pick-threads";
import { spreadBranches } from "./spread-branches";

// A mesh as it stands in space. In the list of nodes that its links and threads count in, the joints of the line come
// first, and then those of one branch after the other. The links are the lines that are always there.
export interface GrownMesh {
  line: Joint[];
  branches: Branch[];
  links: MeshLink[];
  threads: Thread[];
}

// Builds a mesh for a screen: first the centre line, which is always the same, then the branches that grow from it, which
// are spread out evenly, and then the threads between them.
export function buildMesh(area: Area, settings: NetworkSettings, random: Random): GrownMesh {
  const line = placeLine(area, eyeOn(area, settings), settings);
  const reach = reachOn(area, settings);
  const grown = growBranches(line, reach, settings, random);
  const pieces = joinBranches(line, grown);
  const branches = spreadBranches(line, grown, pieces, settings.nodeRoom * reach);
  const threads = pickThreads(line, branches, settings.threadLength * reach, settings.threadsPerNode);
  return { line, branches, links: [...joinLine(line), ...pieces], threads };
}

function placeLine(area: Area, eye: Eye, settings: NetworkSettings): Joint[] {
  const { centreLine, lineTaper: { start, end } } = settings;
  return centreLine.map((turn, index) => ({
    at: intoSpace({ ...onScreen(turn, area), depth: turn.depth }, eye),
    level: 0,
    thickness: start + ((end - start) * index) / (centreLine.length - 1),
    out: 0,
    scale: scaleAt(turn.depth, settings),
  }));
}

// Branches look smaller the further away they grow. This makes up for a part of that, so the mesh looks like one branch
// and not like large ones next to tiny twigs.
function scaleAt(depth: number, settings: NetworkSettings): number {
  return lookAtDepth(depth, settings).size ** -settings.evenness;
}

function joinLine(line: Joint[]): MeshLink[] {
  return line.slice(1).map((_, from) => ({ from, to: from + 1, level: 0, strength: 1 }));
}

// A line for each piece of a branch.
function joinBranches(line: Joint[], branches: Branch[]): MeshLink[] {
  const growths = branches.flatMap((branch) => branch.growths);
  const places = new Map([...line, ...growths.map(({ to }) => to)].map((joint, place) => [joint, place]));
  return growths.map(({ from, to }) => ({ from: places.get(from)!, to: places.get(to)!, level: to.level, strength: 1 }));
}
