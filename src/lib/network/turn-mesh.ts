import type { Branch, Joint } from "./grow-branches";
import type { GrownMesh } from "./build-mesh";
import { lookAtDepth } from "./look-at-depth";
import type { MeshNode, SpacePoint } from "./network-types";
import { ontoScreen, type Eye } from "./perspective";
import { turnAround } from "./space-math";
import type { Turn } from "./turn-branches";

// The nodes of a mesh as the viewer sees them once each branch has turned around the centre line. The line itself stays
// where it is. `reach` is the length after which a node turns as late as a tip.
export function turnMesh({ line, branches }: GrownMesh, turns: Turn[], eye: Eye, reach: number): MeshNode[] {
  return [...line.map((joint) => nodeAt(joint, joint.at, eye)), ...branches.flatMap((branch, index) => turnBranch(branch, turns[index]!, eye, reach))];
}

// A branch turns around the part of the line that it grows from. It is not stiff: the further out a node is, the later it
// follows, so the branch bends while it turns and straightens when it stops.
function turnBranch({ foot, heading, growths }: Branch, { angle, tipAngle }: Turn, eye: Eye, reach: number): MeshNode[] {
  return growths.map(({ to }) => {
    const late = Math.min(1, to.out / reach);
    return nodeAt(to, turnAround(to.at, foot, heading, angle + (tipAngle - angle) * late), eye);
  });
}

function nodeAt({ level, thickness, out }: Joint, at: SpacePoint, eye: Eye): MeshNode {
  const seen = ontoScreen(at, eye);
  return { ...seen, level, thickness, out: out * lookAtDepth(seen.depth, eye).size };
}
