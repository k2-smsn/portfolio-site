import type { Branch, Joint } from "./grow-branches";
import { distanceBetweenPaths, pathsOf, type TurnPath } from "./turn-paths";

// Two nodes that a thread joins while they are near each other, each named by its place in the mesh's list of nodes.
export interface Thread {
  from: number;
  to: number;
}

// Picks which nodes a thread may join. Only neighbours are joined, so threads hardly ever cross and form clean triangles.
// The nearest come first, and each node has at most `most` of them, so that the mesh stays open. The pick is made once, so
// no thread jumps from one node to another.
export function pickThreads(line: Joint[], branches: Branch[], length: number, most: number): Thread[] {
  const paths = pathsOf(line, branches);
  const meetings = meetingsOf(paths, length).filter((meeting) => areNeighbours(meeting, paths));
  return keepFew(nearestFirst(meetings), paths.length, most);
}

// Two nodes and how near they come to each other at some point of a turn.
interface Meeting extends Thread {
  distance: number;
}

function meetingsOf(paths: TurnPath[], length: number): Meeting[] {
  return paths.flatMap((one, from) =>
    paths.flatMap((other, to) => {
      if (to <= from || isJoined(one, other)) return [];
      const distance = distanceBetweenPaths(one, other);
      return distance < NEAR * length ? [{ from, to, distance }] : [];
    }),
  );
}

// Nodes on the same branch are joined by it, and so is a node to the place where its branch leaves the line.
function isJoined(one: TurnPath, other: TurnPath): boolean {
  return one.branch === other.branch || one.foot === other.foot;
}

// Which share of its length a thread must get down to, so that it shows clearly for a while.
const NEAR = 0.7;

// Two nodes are neighbours when no other node is between them. That is when none lies inside the ball that has the two at
// its ends.
function areNeighbours({ from, to, distance }: Meeting, paths: TurnPath[]): boolean {
  return !paths.some((path, index) => {
    if (index === from || index === to) return false;
    return distanceBetweenPaths(path, paths[from]!) ** 2 + distanceBetweenPaths(path, paths[to]!) ** 2 < distance ** 2;
  });
}

function nearestFirst(meetings: Meeting[]): Meeting[] {
  return [...meetings].sort((a, b) => a.distance - b.distance);
}

// The threads that are left when each is only kept while both of its nodes have room for one more.
function keepFew(meetings: Meeting[], nodeCount: number, most: number): Thread[] {
  const counts = new Array<number>(nodeCount).fill(0);
  return meetings.flatMap(({ from, to }) => {
    if (counts[from]! >= most || counts[to]! >= most) return [];
    counts[from]!++;
    counts[to]!++;
    return [{ from, to }];
  });
}
