import { useCallback, useRef, useState } from "react";
import type { Size } from "@/lib/graph/graph-types";

// The outer size of an element in pixels, padding and border included, kept up to date as it resizes. It is null
// until the element is drawn and measured, which happens only in the browser, and while the element is hidden.
// The returned callback goes on the element's `ref`, so an element that appears later, or is swapped for another,
// is measured too. The element itself is kept for code that needs to read it.
export function useElementSize<T extends HTMLElement>(): [(element: T | null) => void, Size | null, React.RefObject<T | null>] {
  const element = useRef<T>(null);
  const observer = useRef<ResizeObserver>(null);
  const [size, setSize] = useState<Size | null>(null);

  const ref = useCallback((next: T | null) => {
    observer.current?.disconnect();
    element.current = next;
    if (!next) return;
    observer.current = new ResizeObserver(() => setSize((current) => keepIfSame(current, sizeOf(next))));
    observer.current.observe(next);
  }, []);

  return [ref, size, element];
}

// The same size keeps the same object, so an unchanged measurement does not draw the graph again.
function keepIfSame(current: Size | null, next: Size | null): Size | null {
  if (current && next && current.width === next.width && current.height === next.height) return current;
  return next;
}

function sizeOf(element: HTMLElement): Size | null {
  if (element.offsetWidth === 0 || element.offsetHeight === 0) return null;
  return { width: element.offsetWidth, height: element.offsetHeight };
}
