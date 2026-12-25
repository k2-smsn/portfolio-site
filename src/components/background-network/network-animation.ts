import { easeLights } from "@/lib/network/ease-lights";
import { findLit } from "@/lib/network/find-lit";
import { fitMesh, type BuiltMesh } from "@/lib/network/fit-mesh";
import { networkSettings, networkStyle } from "@/lib/network/network-settings";
import type { Area, Point } from "@/lib/network/network-types";
import { reachOn, scaleOn } from "@/lib/network/on-screen";
import { stretchMesh } from "@/lib/network/stretch-mesh";
import { swayMesh } from "@/lib/network/sway-mesh";
import { drawNetwork, type Scene } from "./draw-network";

// Runs the background mesh on one canvas. A class fits here because the loop has to remember the mesh, the pointer and
// the lights between frames, and `stop` has to undo everything `start` set up.
// Every visit gets a mesh of its own. It sways by itself, and the nodes near the cursor light up and draw lines to
// it, but the cursor never moves a node. When the visitor asks for reduced motion the mesh sways much slower. Windows
// asks every site for reduced motion when "Show animations in Windows" is off.
// The browser already pauses animation frames in a hidden tab, so the loop needs no check of its own for that.
export class NetworkAnimation {
  private readonly context: CanvasRenderingContext2D;
  private readonly observer: ResizeObserver;
  private readonly listeners = new AbortController();
  private readonly pace = prefersReducedMotion() ? networkSettings.calmShare : 1;
  private readonly seed = Math.floor(Math.random() * 2 ** 32);
  private area: Area = { width: 0, height: 0 };
  private built: BuiltMesh | null = null;
  private pointer: Point | null = null;
  private lastPointer: Point | null = null;
  private lights: number[] = [];
  private drawnAt = 0;
  private frameId = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.context = contextOf(canvas);
    this.observer = new ResizeObserver(() => this.resize());
  }

  // Observing the canvas reports its size once straight away, which sizes it and builds the mesh.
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
    this.keepMesh(fitMesh(this.built, this.area, networkSettings, Math.random));
  }

  // A new mesh has other nodes, so the lights of the old ones are dropped.
  private keepMesh(built: BuiltMesh): void {
    if (built !== this.built) this.lights = [];
    this.built = built;
  }

  private readonly frame = (time: number): void => {
    const seconds = time / 1000;
    if (this.built) this.drawFrame(this.built, seconds);
    this.drawnAt = seconds;
    this.frameId = requestAnimationFrame(this.frame);
  };

  // Moves the nodes and the lights on to this moment and draws them. The seed picks the random curve the mesh sways
  // along.
  private drawFrame(built: BuiltMesh, seconds: number): void {
    const nodes = swayMesh(stretchMesh(built, this.area), this.area, seconds * this.pace, this.seed, networkSettings);
    const reach = networkSettings.cursorDistance * reachOn(this.area, networkSettings);
    this.lights = easeLights(this.lights, nodes, this.pointer, reach, seconds - this.drawnAt, networkSettings.lightTime);
    const scene: Scene = {
      mesh: { ...built.mesh, nodes },
      scale: scaleOn(this.area, networkSettings),
      cursor: this.lastPointer,
      lit: findLit(nodes, this.lights, this.lastPointer, reach),
    };
    drawNetwork(this.context, this.area, scene, networkStyle);
  }

  // The canvas lets pointer events pass through to the page, so the pointer is followed on the window. A touch
  // ends when the finger lifts or the browser takes the gesture over for scrolling. The last place of the pointer is
  // kept, because the lines to it take a moment to fade.
  private listenToPointer(): void {
    const options = { signal: this.listeners.signal, passive: true };
    const follow = (event: PointerEvent) => (this.pointer = this.lastPointer = pointerOnCanvas(event, this.canvas));
    const forget = () => (this.pointer = null);
    window.addEventListener("pointermove", follow, options);
    window.addEventListener("pointerup", (event) => event.pointerType !== "mouse" && forget(), options);
    window.addEventListener("pointercancel", forget, options);
    window.addEventListener("blur", forget, options);
    document.documentElement.addEventListener("pointerleave", forget, options);
  }
}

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

function pointerOnCanvas(event: PointerEvent, canvas: HTMLCanvasElement): Point {
  const box = canvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}
