import { easeLights } from "@/lib/network/ease-lights";
import { easePulls } from "@/lib/network/ease-pulls";
import { findLit } from "@/lib/network/find-lit";
import { fitMesh, type BuiltMesh } from "@/lib/network/fit-mesh";
import { keepApart } from "@/lib/network/keep-apart";
import { networkSettings, networkStyle } from "@/lib/network/network-settings";
import type { Area, Mesh, MeshNode, Point } from "@/lib/network/network-types";
import { reachOn, scaleOn } from "@/lib/network/on-screen";
import { eyeOn } from "@/lib/network/perspective";
import { pullMesh } from "@/lib/network/pull-mesh";
import { showThreads } from "@/lib/network/show-threads";
import { stretchMesh, stretchPoint } from "@/lib/network/stretch-mesh";
import { swayMesh } from "@/lib/network/sway-mesh";
import { turnBranches, type Turn } from "@/lib/network/turn-branches";
import { turnMesh } from "@/lib/network/turn-mesh";
import { drawNetwork, type Scene } from "./draw-network";

// Runs the background mesh on one canvas. A class fits here because the loop has to remember the mesh, the pointer, the
// lights, the turns and the pulls between frames, and `stop` has to undo everything `start` set up.
// Every visit gets a mesh of its own. Its branches turn around the centre line and all of it sways, and the branches near
// the cursor light up, turn to face it and lean towards it a little. When the visitor asks for reduced motion the
// branches turn and sway much slower. Windows asks every site for reduced motion when "Show animations in Windows" is off.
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
  private turns: Turn[] = [];
  private pulls: Point[] = [];
  private leans: Point[] = [];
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

  // A new mesh has other branches, so what the old ones did is dropped.
  private keepMesh(built: BuiltMesh): void {
    if (built !== this.built) [this.lights, this.turns, this.pulls, this.leans] = [[], [], [], []];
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
    const mesh = this.moveMesh(built, seconds);
    const reach = networkSettings.cursorDistance * reachOn(this.area, networkSettings);
    this.lights = easeLights(this.lights, mesh.nodes, this.pointer, reach, seconds - this.drawnAt, networkSettings.lightTime);
    const scene: Scene = { mesh, scale: scaleOn(this.area, networkSettings), lit: findLit(mesh.nodes, this.lights) };
    drawNetwork(this.context, this.area, scene, networkStyle);
  }

  // The branches turn first and then sway along the random curve that the seed picks. They turn on the screen that the mesh
  // was built for, so the pointer is moved there as well. Threads show between nodes that the turning brings together.
  // Nodes that pass in front of each other make room, before the cursor pulls on them.
  private moveMesh({ mesh, area }: BuiltMesh, seconds: number): Mesh {
    const [eye, reach] = [eyeOn(area, networkSettings), reachOn(area, networkSettings)];
    const pointer = this.pointer && stretchPoint(this.pointer, this.area, area);
    this.turns = turnBranches(this.turns, mesh.branches, pointer, area, seconds - this.drawnAt, this.pace, networkSettings);
    const turned = turnMesh(mesh, this.turns, eye, reach);
    const threads = showThreads(mesh.threads, turned, eye, networkSettings.threadLength * reach);
    const swayed = swayMesh(stretchMesh(turned, area, this.area), this.area, seconds * this.pace, this.seed, networkSettings);
    const nodes = keepApart(swayed, networkSettings.nodeGap * reachOn(this.area, networkSettings));
    return { nodes: this.pullNodes({ nodes, links: mesh.links }, seconds), links: [...mesh.links, ...threads] };
  }

  // The pull is worked out from places without a pull in them, or it would chase itself.
  private pullNodes(mesh: Mesh, seconds: number): MeshNode[] {
    const passed = seconds - this.drawnAt;
    this.pulls = pullMesh(this.pulls, mesh, this.pointer, reachOn(this.area, networkSettings), passed, networkSettings);
    this.leans = easePulls(this.leans, this.pulls, passed, networkSettings.leanTime);
    return mesh.nodes.map((node, index) => ({ ...node, x: node.x + this.leans[index]!.x, y: node.y + this.leans[index]!.y }));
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
