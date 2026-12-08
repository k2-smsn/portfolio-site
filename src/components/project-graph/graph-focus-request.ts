import { useEffect } from "react";

// GRAPH FOCUS REQUESTS
// Other parts of the page, such as a project in the projects section, ask the graph to open one of its nodes by
// sending an event on the window. The graph listens for it, so neither part has to hold the other's state.

const REQUEST = "graph-focus-request";

export function requestGraphFocus(nodeId: string): void {
  window.dispatchEvent(new CustomEvent<string>(REQUEST, { detail: nodeId }));
}

export function useGraphFocusRequests(onRequest: (nodeId: string) => void): void {
  useEffect(() => {
    const listener = (event: Event) => onRequest((event as CustomEvent<string>).detail);
    window.addEventListener(REQUEST, listener);
    return () => window.removeEventListener(REQUEST, listener);
  }, [onRequest]);
}
