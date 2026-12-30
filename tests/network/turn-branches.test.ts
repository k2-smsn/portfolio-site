import { describe, expect, it } from "vitest";
import { buildMesh } from "../../src/lib/network/build-mesh";
import { networkSettings } from "../../src/lib/network/network-settings";
import type { Point } from "../../src/lib/network/network-types";
import { reachOn } from "../../src/lib/network/on-screen";
import { eyeOn, intoSpace, ontoScreen } from "../../src/lib/network/perspective";
import { seededRandom } from "../../src/lib/network/seeded-random";
import { angleBetween, shareBeside, turnAround } from "../../src/lib/network/space-math";
import { turnBranches, type Turn } from "../../src/lib/network/turn-branches";

const area = { width: 1440, height: 790 };
const [eye, reach] = [eyeOn(area, networkSettings), reachOn(area, networkSettings)];
const { branches } = buildMesh(area, networkSettings, seededRandom(4));
const FULL_TURN = 2 * Math.PI;
const roaming = networkSettings.turnSpeed * FULL_TURN;

// Cursors above, below and beside the line.
const cursors = [{ x: 700, y: 250 }, { x: 700, y: 760 }, { x: 1300, y: 380 }, { x: 200, y: 500 }];

// The turns after each frame, starting from the ones given.
function framesOf(start: Turn[], cursor: Point | null, seconds: number, frameRate = 60): Turn[][] {
  const frames = [start];
  for (let frame = 0; frame < seconds * frameRate; frame++) frames.push(turnBranches(frames.at(-1)!, branches, cursor, area, 1 / frameRate, 1, networkSettings));
  return frames.slice(1);
}

// How far each branch still has to turn to face the cursor.
const leftOf = (turns: Turn[], cursor: Point) => branches.map(({ foot, heading, middle }, index) => angleBetween(turnAround(middle, foot, heading, turns[index]!.angle), goalAt(cursor, index), foot, heading));
const goalAt = (cursor: Point, index: number) => intoSpace({ ...cursor, depth: ontoScreen(branches[index]!.foot, eye).depth }, eye);

// The branches that leave the line within this many reaches of the cursor and have it well to one side of the line.
const near = (cursor: Point, reaches: number) => branches.flatMap(({ foot, heading }, index) => {
  const seen = ontoScreen(foot, eye);
  const isNear = Math.hypot(seen.x - cursor.x, seen.y - cursor.y) < reaches * reach;
  return isNear && shareBeside(goalAt(cursor, index), foot, heading) > 0.7 ? [index] : [];
});

describe("turnBranches", () => {
  it("lets every branch roam at a steady speed without a cursor, the other way than the one before it", () => {
    framesOf([], null, 3).at(-1)!.forEach(({ angle }, index) => expect(angle).toBeCloseTo((index % 2 === 0 ? 1 : -1) * roaming * 3));
  });

  it("roams slower at a slower pace", () => {
    const [usual, calm] = [1, 0.5].map((pace) => turnBranches([], branches, null, area, 0.05, pace, networkSettings));
    usual!.forEach(({ angle }, index) => expect(calm![index]!.angle).toBeCloseTo(angle / 2));
  });

  it("turns the branches near the cursor until they face it, wherever it is", () => {
    for (const cursor of cursors) {
      const left = leftOf(framesOf([], cursor, 10).at(-1)!, cursor);
      expect(near(cursor, 1.5).length).toBeGreaterThan(0);
      for (const index of near(cursor, 1.5)) expect(Math.abs(left[index]!)).toBeLessThan(0.4);
    }
  });

  it("leaves branches far from the cursor to roam", () => {
    const [cursor, start] = [{ x: 1300, y: 380 }, framesOf([], null, 1).at(-1)!];
    const [followed, roamed] = [cursor, null].map((at) => framesOf(start, at, 3).at(-1)!);
    const far = branches.flatMap(({ foot }, index) => (Math.abs(ontoScreen(foot, eye).x - cursor.x) > networkSettings.faceDistance * reach ? [index] : []));
    expect(far.length).toBeGreaterThan(3);
    for (const index of far) expect(followed![index]!.angle).toBeCloseTo(roamed![index]!.angle);
  });

  it("never turns past the cursor and back", () => {
    for (const cursor of cursors) {
      const lefts = framesOf([], cursor, 12).map((turns) => leftOf(turns, cursor));
      for (const index of near(cursor, 1)) {
        const [start, end] = [lefts[0]![index]!, lefts.at(-1)![index]!];
        for (const left of lefts) expect(Math.sign(start) * (left[index]! - end)).toBeGreaterThan(-0.02);
      }
    }
  });

  it("starts, turns and stops slowly, also when the cursor leaps from side to side", () => {
    const fastest = Math.max(networkSettings.faceSpeed, networkSettings.turnSpeed) * FULL_TURN;
    let turns: Turn[] = [];
    for (const cursor of [...cursors, null, ...cursors]) {
      for (const next of framesOf(turns, cursor, 0.7)) {
        next.forEach(({ speed }, index) => {
          expect(Math.abs(speed)).toBeLessThanOrEqual(fastest + 1e-9);
          expect(Math.abs(speed - (turns[index]?.speed ?? speed))).toBeLessThan(0.2 * fastest);
        });
        turns = next;
      }
    }
  });

  it("lets the tips follow later, never the wrong way, and catch up when the branch stops", () => {
    for (const cursor of cursors) {
      const frames = framesOf([], cursor, 15);
      for (const index of near(cursor, 1)) {
        const tips = frames.map((turns) => turns[index]!.tipAngle);
        const way = Math.sign(tips.at(-1)!);
        tips.slice(1).forEach((tip, frame) => expect(way * (tip - tips[frame]!)).toBeGreaterThan(-0.001));
        expect(Math.abs(frames[60]![index]!.angle)).toBeGreaterThan(Math.abs(tips[60]!));
        expect(tips.at(-1)!).toBeCloseTo(frames.at(-1)![index]!.angle, 1);
      }
    }
  });

  it("lets the branches roam on from where they are when the cursor is gone", () => {
    const faced = framesOf([], cursors[0]!, 5).at(-1)!;
    const after = framesOf(faced, null, 5);
    after[0]!.forEach(({ angle }, index) => expect(Math.abs(angle - faced[index]!.angle)).toBeLessThan(0.02));
    after.at(-1)!.forEach(({ speed }, index) => expect(speed).toBeCloseTo((index % 2 === 0 ? 1 : -1) * roaming));
  });

  it("turns about as fast at every frame rate", () => {
    const [slow, fast] = [30, 144].map((frameRate) => framesOf([], cursors[1]!, 1.5, frameRate).at(-1)!);
    slow!.forEach(({ angle }, index) => expect(Math.abs(angle - fast![index]!.angle)).toBeLessThan(0.05));
  });

  it("goes on from where it was after a long pause", () => {
    const before = framesOf([], cursors[0]!, 1).at(-1)!;
    const after = turnBranches(before, branches, cursors[0]!, area, 600, 1, networkSettings);
    after.forEach(({ angle }, index) => expect(Math.abs(angle - before[index]!.angle)).toBeLessThan(0.1));
  });

  it("gives usable numbers with the cursor right where a branch leaves the line, and on a canvas with no size", () => {
    const onFoot = turnBranches([], branches, ontoScreen(branches[4]!.foot, eye), area, 0.02, 1, networkSettings);
    const none = { width: 0, height: 0 };
    const noSize = turnBranches([], buildMesh(none, networkSettings, seededRandom(1)).branches, { x: 0, y: 0 }, none, 0.02, 1, networkSettings);
    for (const { angle, speed } of [...onFoot, ...noSize]) expect([angle, speed].every(Number.isFinite)).toBe(true);
  });
});
