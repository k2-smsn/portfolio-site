"use client";

import { useEffect, useRef } from "react";
import { NetworkAnimation } from "./network-animation";

// The mesh of nodes behind the whole site. It is decoration only, so screen readers skip it and clicks pass through it.
// A page has to position its content, such as with `relative`, because this canvas is fixed and would be painted over
// content that is not.
export function BackgroundNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const animation = new NetworkAnimation(canvasRef.current!);
    animation.start();
    return () => animation.stop();
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
}
