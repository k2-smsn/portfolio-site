import { clearBand } from "@/lib/network/clear-band";
import { findGlows } from "@/lib/network/find-glows";
import { findLinks } from "@/lib/network/find-links";
import { fitNodes } from "@/lib/network/fit-nodes";
import { floatNodes } from "@/lib/network/float-nodes";
import { networkSettings, networkStyle } from "@/lib/network/network-settings";
import type { Area, Cursor, NetworkNode, NetworkSettings, NetworkStyle, Point } from "@/lib/network/network-types";
import { stepNodes } from "@/lib/network/step-nodes";
import { drawNetwork } from "./draw-network";

// Runs the background network on one canvas. A class fits here because the loop has to remember the nodes, the
// pointer and the last frame time between frames, and `stop` has to undo everything `start` set up.
// The web has two modes. Normally the nodes drift across the screen and a moving cursor drags them along. When
// the visitor asks for reduced motion the web is calm: nodes do not travel and the cursor drags nothing, but
// each node floats gently around its own spot and the lines to the cursor are still drawn. Windows asks every
// site for reduced motion when "Show animations in Windows" is off.
// The browser already pauses animation frames in a hidden tab, so the loop needs no check of its own for that.
export class NetworkAnimation {
  private readonly context: CanvasRenderingContext2D;
  private readonly observer: ResizeObserver;
  private readonly listeners = new AbortController();
  private readonly calm = prefersReducedMotion();
  private readonly floatDistance: number;
  private area: Area = { width: 0, height: 0 };
  private nodes: NetworkNode[] = [];
  private pointer: Point | null = null;
  private lastPointer: Point | null = null;
  private lastTime: number | null = null;
  private frameId = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly settings: NetworkSettings = networkSettings,
    private readonly style: NetworkStyle = networkStyle,
  ) {
    this.context = contextOf(canvas);
    this.observer = new ResizeObserver(() => this.resize());
    this.floatDistance = floatDistanceFor(this.calm, settings);
  }

  // Observing the canvas reports its size once straight away, which sizes it and places the first nodes.
  start(): void {
    this.observer.observe(this.canvas);
    this.listenToPointer();
    this.frameId = requestAnimationFrame(this.frame);
  }

  stop(): void {
    cancelAnimationFrame(this.frameId);
    this.observer.disconnect();
    this.listeners.abort();
  }

  private resize(): void {
    this.area = measureArea(this.canvas);
    sizeCanvas(this.canvas, this.context, this.area);
    this.nodes = fitNodes(this.nodes, this.area, this.settings);
  }

  private readonly frame = (time: number): void => {
    const seconds = frameSeconds(this.lastTime, time, this.calm);
    const cursor = measureCursor(this.pointer, this.lastPointer, seconds);
    this.lastTime = time;
    this.lastPointer = this.pointer;

    this.nodes = stepNodes(this.nodes, this.area, cursor, this.settings, seconds);
    const shown = floatNodes(this.nodes, time / 1000, this.floatDistance, this.settings.floatSpeed);
    const links = findLinks(shown, cursor, clearBand(this.area, this.settings), this.settings);
    drawNetwork(this.context, this.area, shown, links, findGlows(shown, cursor, this.settings.glowReach), this.style);
    this.frameId = requestAnimationFrame(this.frame);
  };

  // The canvas lets pointer events pass through to the page, so the pointer is followed on the window. A touch
  // ends when the finger lifts or the browser takes the gesture over for scrolling.
  private listenToPointer(): void {
    const options = { signal: this.listeners.signal, passive: true };
    const forget = () => (this.pointer = null);
    window.addEventListener("pointermove", (event) => (this.pointer = pointerOnCanvas(event, this.canvas)), options);
    window.addEventListener("pointerup", (event) => event.pointerType !== "mouse" && forget(), options);
    window.addEventListener("pointercancel", forget, options);
    window.addEventListener("blur", forget, options);
    document.documentElement.addEventListener("pointerleave", forget, options);
  }
}

// A long gap, such as after the tab was hidden, counts as one short frame, so nodes do not jump across the screen.
const MAX_FRAME_SECONDS = 0.05;

// Very sharp screens are drawn at twice the CSS size at most. More pixels would cost speed without a visible gain.
const MAX_PIXEL_RATIO = 2;

function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The background network needs a 2D canvas context");
  return context;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Only the calm web floats. A drifting web already moves, and a float on top of it would only make it wobble.
function floatDistanceFor(calm: boolean, settings: NetworkSettings): number {
  return calm ? settings.floatDistance : 0;
}

function measureArea(canvas: HTMLCanvasElement): Area {
  return { width: canvas.clientWidth, height: canvas.clientHeight };
}

// The canvas holds more pixels than its CSS size on sharp screens, and the transform lets all drawing code keep
// working in CSS pixels.
function sizeCanvas(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, area: Area): void {
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
  canvas.width = Math.round(area.width * ratio);
  canvas.height = Math.round(area.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// A calm web always gets a frame of zero seconds, so nodes do not travel and the cursor has no speed to drag with.
function frameSeconds(lastTime: number | null, time: number, calm: boolean): number {
  if (calm || lastTime === null) return 0;
  return Math.min(MAX_FRAME_SECONDS, (time - lastTime) / 1000);
}

// The cursor's speed comes from how far the pointer moved since the last frame, so it drops to zero as soon as the
// pointer stops, even though no event says so.
function measureCursor(pointer: Point | null, lastPointer: Point | null, seconds: number): Cursor | null {
  if (!pointer) return null;
  if (!lastPointer || seconds === 0) return { ...pointer, vx: 0, vy: 0 };
  return { ...pointer, vx: (pointer.x - lastPointer.x) / seconds, vy: (pointer.y - lastPointer.y) / seconds };
}

function pointerOnCanvas(event: PointerEvent, canvas: HTMLCanvasElement): Point {
  const box = canvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}
