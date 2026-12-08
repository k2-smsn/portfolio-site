import { useEffect, useRef } from "react";
import { graphSettings } from "@/lib/graph/graph-settings";
import type { Point } from "@/lib/graph/graph-types";
import { nearestPoint } from "@/lib/graph/nearest-point";

// The cursor joins the graph as one more node: a line reaches from it to the nearest node within reach, stronger
// the closer it is, the same feel as the background web. The node points are measured on screen every frame while
// a mouse is over the page, so the line stays attached while the camera moves. The line is set on the element
// directly, so a moving mouse does not render the graph again.
export function CursorLine({ container }: { container: React.RefObject<HTMLElement | null> }) {
  const lineRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    const follower = followMouse(container.current!, lineRef.current!);
    return follower.stop;
  }, [container]);

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <line ref={lineRef} className="stroke-smoke" strokeWidth={2} opacity={0} />
    </svg>
  );
}

function followMouse(container: HTMLElement, line: SVGLineElement): { stop: () => void } {
  const listeners = new AbortController();
  let pointer: Point | null = null;
  let frameId = 0;

  const frame = () => {
    drawLine(line, pointer && nearestPoint(measurePoints(container), pointer, graphSettings.cursorReach), pointer);
    frameId = pointer ? requestAnimationFrame(frame) : 0;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer = pointOn(event, container);
    if (!frameId) frameId = requestAnimationFrame(frame);
  };
  const leave = () => {
    pointer = null;
  };

  const options = { signal: listeners.signal, passive: true };
  window.addEventListener("pointermove", move, options);
  window.addEventListener("blur", leave, options);
  document.documentElement.addEventListener("pointerleave", leave, options);

  return {
    stop: () => {
      cancelAnimationFrame(frameId);
      listeners.abort();
    },
  };
}

function measurePoints(container: HTMLElement): Point[] {
  const box = container.getBoundingClientRect();
  return [...container.querySelectorAll("[data-node-point]")].map((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top };
  });
}

function pointOn(event: PointerEvent, container: HTMLElement): Point {
  const box = container.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

// The line is hidden when the cursor has left or no node is in reach.
function drawLine(line: SVGLineElement, nearest: { point: Point; strength: number } | null, pointer: Point | null): void {
  if (!nearest || !pointer) {
    line.setAttribute("opacity", "0");
    return;
  }
  line.setAttribute("x1", String(pointer.x));
  line.setAttribute("y1", String(pointer.y));
  line.setAttribute("x2", String(nearest.point.x));
  line.setAttribute("y2", String(nearest.point.y));
  line.setAttribute("opacity", String(0.3 + nearest.strength * 0.6));
}
