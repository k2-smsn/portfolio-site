import { useEffect, useRef } from "react";
import type { Point } from "@/lib/graph/graph-types";
import { distanceBetween } from "@/lib/network/network-math";
import { NODE_COLOUR, type ColourKey } from "./node-colours";

type PulseProps = { from: Point; to: Point; colour: ColourKey; order: number };

// A small dot that runs the length of a line, then rests out of sight before the next run. Only its place and its opacity
// change, and the browser moves both without any script and without drawing the page again. That is why it is an element of
// its own and not a shape inside the drawing of the lines, which would be drawn again on every frame. It runs between the
// points it was made for, so a line that moves needs a new pulse.
export function Pulse({ from, to, colour, order }: PulseProps) {
  const dotRef = useRef<HTMLSpanElement>(null);

  // The points are new objects on every drawing, so the effect goes by their numbers.
  useEffect(() => {
    const run = dotRef.current!.animate(...pulseRun(from, to, order));
    return () => run.cancel();
  }, [from.x, from.y, to.x, to.y, order]);

  return <span ref={dotRef} className={`absolute -top-[3.5px] -left-[3.5px] size-[7px] rounded-full opacity-0 ${NODE_COLOUR[colour].fill}`} />;
}

// Pixels and seconds. Every line has the same pulse speed, and each line starts at a different point of the cycle so the
// pulses do not march in step.
const PULSE_SPEED = 110;
const PULSE_REST = 1.4;
const STEP_BETWEEN_LINES = 0.61;

function pulseRun(from: Point, to: Point, order: number): [Keyframe[], KeyframeAnimationOptions] {
  const travel = Math.max(0.5, distanceBetween(from, to) / PULSE_SPEED);
  const cycle = travel + PULSE_REST;
  const startedAgo = (order * STEP_BETWEEN_LINES) % cycle;
  return [pulseFrames(from, to, travel / cycle), { duration: cycle * 1000, delay: -startedAgo * 1000, iterations: Infinity }];
}

// The dot is on its way for the first `moving` share of the cycle. It fades in as it sets off and out as it arrives.
function pulseFrames(from: Point, to: Point, moving: number): Keyframe[] {
  return [
    { offset: 0, transform: placeAt(from), opacity: 0 },
    { offset: 0.08, opacity: 0.9 },
    { offset: moving * 0.85, opacity: 0.9 },
    { offset: moving, transform: placeAt(to), opacity: 0 },
    { offset: 1, transform: placeAt(to), opacity: 0 },
  ];
}

function placeAt({ x, y }: Point): string {
  return `translate(${x}px, ${y}px)`;
}
