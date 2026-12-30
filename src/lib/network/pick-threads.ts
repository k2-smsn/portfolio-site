import type { Branch, Joint } from "./grow-branches";
import type { Random, SpacePoint } from "./network-types";
import { distanceInSpace, turnsAround } from "./space-math";

// Two nodes that a thread joins while they are near each other, each named by its place in the mesh's list of nodes.
export interface Thread {
  from: number;
  to: number;
}

// Picks which nodes a thread may join: by chance, but at most `most` for each node, so that the mesh stays open and no node
// is joined to everything around it. The pick is made once, so no thread jumps from one node to another.
export function pickThreads(line: Joint[], branches: Branch[], length: number, most: number, random: Random): Thread[] {
  const paths = pathsOf(line, branches);
  return keepFew(shuffle(threadsBetween(paths, length), random), paths.length, most);
}

// The circle on which a node goes round while its branch turns around the centre line at `foot`. A node of the line does
// not turn, so its circle has no size, and it has no branch.
interface Path {
  branch: Branch | null;
  foot: SpacePoint;
  centre: SpacePoint;
  radius: number;
}

// One for each node, in the order of the mesh's list of nodes.
function pathsOf(line: Joint[], branches: Branch[]): Path[] {
  return [
    ...line.map(({ at }) => ({ branch: null, foot: at, centre: at, radius: 0 })),
    ...branches.flatMap((branch) => branch.growths.map(({ to }) => ({ branch, foot: branch.foot, ...turnsAround(to.at, branch.foot, branch.heading) }))),
  ];
}

// A thread for every two nodes that come near each other at some point of a turn.
function threadsBetween(paths: Path[], length: number): Thread[] {
  return paths.flatMap((one, from) =>
    paths.slice(from + 1).flatMap((other, index) => (doMeet(one, other, length) ? [{ from, to: from + 1 + index }] : [])),
  );
}

// Nodes on the same branch are joined by it, and so is a node to the place where its branch leaves the line. The line is
// nearly straight between two branches, so their nodes are nearest to each other when both are on the same side of it.
function doMeet(one: Path, other: Path, length: number): boolean {
  if (one.branch === other.branch || one.foot === other.foot) return false;
  return Math.hypot(distanceInSpace(one.centre, other.centre), one.radius - other.radius) < NEAR * length;
}

// Which share of its length a thread must get down to, so that it shows clearly for a while.
const NEAR = 0.7;

function shuffle<Item>(items: Item[], random: Random): Item[] {
  return items.map((item) => ({ item, place: random() })).sort((a, b) => a.place - b.place).map(({ item }) => item);
}

// The threads that are left when each is only kept while both of its nodes have room for one more.
function keepFew(threads: Thread[], nodeCount: number, most: number): Thread[] {
  const counts = new Array<number>(nodeCount).fill(0);
  return threads.filter(({ from, to }) => {
    if (counts[from]! >= most || counts[to]! >= most) return false;
    counts[from]!++;
    counts[to]!++;
    return true;
  });
}
