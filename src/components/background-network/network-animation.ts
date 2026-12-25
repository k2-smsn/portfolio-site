import { easeLights } from "@/lib/network/ease-lights";
import { findLit } from "@/lib/network/find-lit";
import { fitMesh, type BuiltMesh } from "@/lib/network/fit-mesh";
import { networkSettings, networkStyle } from "@/lib/network/network-settings";
import type { Area, MeshNode, Point } from "@/lib/network/network-types";
import { reachOn, scaleOn } from "@/lib/network/on-screen";
import { pullMesh } from "@/lib/network/pull-mesh";
import { stretchMesh } from "@/lib/network/stretch-mesh";
import { swayMesh } from "@/lib/network/sway-mesh";
import { drawNetwork, type Scene } from "./draw-network";

// Runs the background mesh on one canvas. A class fits here because the loop has to remember the mesh, the pointer, the
// lights and the pulls between frames, and `stop` has to undo everything `start` set up.
// Every visit gets a mesh of its own. It sways by itself, and the nodes near the cursor light up and follow it
// a short way, dragging the centre line along. When the visitor asks for reduced motion the mesh
// sways much slower. Windows asks every site for reduced motion when "Show animations in Windows" is off.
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
  private lights: number[] = [];
  private pulls: Point[] = [];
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

  // A new mesh has other nodes, so the lights and pulls of the old ones are dropped.
  private keepMesh(built: BuiltMesh): void {
    if (built !== this.built) [this.lights, this.pulls] = [[], []];
    this.built = built;
  }

  private readonly frame = (time: number): void => {
    const seconds = time / 1000;
    if (this.built) this.drawFrame(this.built, seconds);
    this.drawnAt = seconds;
    this.frameId = requestAnimationFrame(this.frame);
  };

  // Moves the nodes and the lights on to this moment and draws them.
  private drawFrame(built: BuiltMesh, seconds: number): void {
    const nodes = this.moveNodes(built, seconds);
    const reach = networkSettings.cursorDistance * reachOn(this.area, networkSettings);
    this.lights = easeLights(this.lights, nodes, this.pointer, reach, seconds - this.drawnAt, networkSettings.lightTime);
    const scene: Scene = {
      mesh: { ...built.mesh, nodes },
      scale: scaleOn(this.area, networkSettings),
      lit: findLit(nodes, this.lights),
    };
    drawNetwork(this.context, this.area, scene, networkStyle);
  }

  // The nodes sway first, along the random curve that the seed picks, and the cursor pulls them from there. The pull is
  // worked out from places without a pull in them, or it would chase itself.
  private moveNodes(built: BuiltMesh, seconds: number): MeshNode[] {
    const swayed = swayMesh(stretchMesh(built, this.area), this.area, seconds * this.pace, this.seed, networkSettings);
    const mesh = { ...built.mesh, nodes: swayed };
    this.pulls = pullMesh(this.pulls, mesh, this.pointer, reachOn(this.area, networkSettings), seconds - this.drawnAt, networkSettings);
    return shiftNodes(swayed, this.pulls);
  }

  // The canvas lets pointer events pass through to the page, so the pointer is followed on the window. A touch
  // ends when the finger lifts or the browser takes the gesture over for scrolling.
  private listenToPointer(): void {
    const options = { signal: this.listeners.signal, passive: true };
    const follow = (event: PointerEvent) => (this.pointer = pointerOnCanvas(event, this.canvas));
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

function shiftNodes(nodes: MeshNode[], pulls: Point[]): MeshNode[] {
  return nodes.map((node, index) => ({ ...node, x: node.x + pulls[index]!.x, y: node.y + pulls[index]!.y }));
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
