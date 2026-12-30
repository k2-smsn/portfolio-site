import { describe, expect, it } from "vitest";
import { easePulls } from "../../src/lib/network/ease-pulls";
import type { Point } from "../../src/lib/network/network-types";

const pull = [{ x: 30, y: -40 }];

// How far the node leans after each frame while the pull on it stays the same.
function framesOf(start: Point[], pulls: Point[], seconds: number, frameRate = 60): Point[][] {
  const frames = [start];
  for (let frame = 0; frame < seconds * frameRate; frame++) frames.push(easePulls(frames.at(-1)!, pulls, 1 / frameRate, 0.4));
  return frames.slice(1);
}

describe("easePulls", () => {
  it("brings each node to where it is pulled, slowly and never past it", () => {
    const across = framesOf([], pull, 5).map(([lean]) => lean!.x);
    expect(across[0]).toBeLessThan(2);
    expect(across).toEqual([...across].sort((a, b) => a - b));
    expect(across.at(-1)).toBeCloseTo(30, 1);
    expect(across.at(-1)).toBeLessThanOrEqual(30);
  });

  it("goes home the same way when the pull is gone", () => {
    const home = framesOf(pull, [{ x: 0, y: 0 }], 5).map(([lean]) => lean!.x);
    expect(home[0]).toBeGreaterThan(28);
    expect(home.at(-1)).toBeCloseTo(0, 1);
  });

  it("is as slow at every frame rate", () => {
    const [slow, fast] = [30, 120].map((frameRate) => framesOf([], pull, 1, frameRate).at(-1)![0]!);
    expect(slow!.x).toBeCloseTo(fast!.x);
  });
});
