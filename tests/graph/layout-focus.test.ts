import { describe, expect, it } from "vitest";
import { layoutFocus } from "../../src/lib/graph/layout-focus";
import { nudge } from "../../src/lib/graph/nudge";
import type { Neighbours } from "../../src/lib/graph/graph-types";

// Nudges are off here, so positions can be checked exactly. The tests at the end turn them on.
const settings = {
  ringGap: 50,
  minRingRadius: 150,
  ringStretch: 1,
  nodeRoomAcross: 50,
  nodeRoomDown: 50,
  margin: 10,
  hintRoom: 0,
  stackColumn: 100,
  stackRow: 80,
  angleJitter: 0,
  distanceJitter: 0,
  satelliteDistance: 80,
  satelliteStep: 0.5,
  satelliteMaxSpread: 2,
  satelliteJitter: 0,
};
const nudged = { ...settings, angleJitter: 0.2, distanceJitter: 0.15, satelliteJitter: 0.1 };

function around(parentId: string | null, childIds: string[], satelliteIds: Record<string, string[]> = {}): Neighbours {
  return { parentId, childIds, satelliteIds };
}
const wide = { width: 1600, height: 1000 };
const smallPanel = { width: 100, height: 100 };

describe("layoutFocus", () => {
  it("centres the panel and hangs a single child below it", () => {
    const layout = layoutFocus(around(null, ["a"]), wide, smallPanel, settings);
    expect(layout.centre).toEqual({ x: 800, y: 500 });
    expect(layout.neighbours[0]!.x).toBeCloseTo(800);
    expect(layout.neighbours[0]!.y).toBeCloseTo(650);
  });

  it("stretches the ring across the screen but not down it", () => {
    const stretched = { ...settings, ringStretch: 1.5 };
    // With no parent the ring starts straight down, so four children sit below, left, above and right.
    const four = layoutFocus(around(null, ["a", "b", "c", "d"]), wide, smallPanel, stretched);
    const [below, left, above, right] = four.neighbours;
    expect(below!.y - four.centre.y).toBeCloseTo(150);
    expect(four.centre.y - above!.y).toBeCloseTo(150);
    expect(four.centre.x - left!.x).toBeCloseTo(225);
    expect(right!.x - four.centre.x).toBeCloseTo(225);
  });

  it("keeps the ring round when the oval would push the satellites off the screen", () => {
    const stretched = { ...settings, ringStretch: 2 };
    // The left child carries one satellite. As an oval the picture is 780 pixels across and does not fit in 600, but
    // round it is 480 and fits, satellite included.
    const layout = layoutFocus(around(null, ["a", "b", "c", "d"], { b: ["s1"] }), { width: 600, height: 1000 }, smallPanel, stretched);
    const left = layout.neighbours[1]!;
    expect(layout.satellites).toHaveLength(1);
    expect(layout.centre.x - left.x).toBeCloseTo(150);
  });

  it("puts the parent straight above and spreads the children round the rest of the ring", () => {
    const layout = layoutFocus(around("p", ["a", "b", "c"]), wide, smallPanel, settings);
    const [parent, ...children] = layout.neighbours;
    expect(parent).toMatchObject({ id: "p", isParent: true });
    expect(parent!.x).toBeCloseTo(layout.centre.x);
    expect(parent!.y).toBeLessThan(layout.centre.y);
    expect(children.map((child) => child.isParent)).toEqual([false, false, false]);
    expect(children[0]!.x).toBeGreaterThan(layout.centre.x);
    expect(children[1]!.y).toBeGreaterThan(layout.centre.y);
    expect(children[2]!.x).toBeLessThan(layout.centre.x);
  });

  it("keeps neighbours the ring gap clear of a wide panel", () => {
    const panel = { width: 600, height: 100 };
    const layout = layoutFocus(around("p", ["a"]), wide, panel, settings);
    const [parent, child] = layout.neighbours;
    expect(layout.centre.y - parent!.y).toBeCloseTo(150);
    expect(child!.y - layout.centre.y).toBeCloseTo(150);
  });

  it("moves the picture down when the parent would go above the screen", () => {
    const panel = { width: 600, height: 800 };
    const layout = layoutFocus(around("p", []), wide, panel, settings);
    const parent = layout.neighbours[0]!;
    expect(parent.y - settings.nodeRoomDown).toBeGreaterThanOrEqual(settings.margin - 1e-9);
  });

  it("moves the picture up to keep the hint room at the bottom clear", () => {
    const withHint = { ...settings, hintRoom: 40 };
    const viewport = { width: 1600, height: 600 };
    const layout = layoutFocus(around(null, ["a"]), viewport, { width: 300, height: 100 }, withHint);
    // The child hangs 150 below the panel's middle and its room reaches 50 further, while the panel reaches 50 above
    // the middle. Centred on a 600 pixel screen the picture ends at 500, inside the 550 limit, so it stays centred.
    expect(layout.neighbours[0]!.y + withHint.nodeRoomDown).toBeCloseTo(500);
    const short = layoutFocus(around(null, ["a"]), { width: 1600, height: 400 }, { width: 300, height: 100 }, withHint);
    expect(short.neighbours[0]!.y + withHint.nodeRoomDown).toBeCloseTo(400 - withHint.margin - withHint.hintRoom);
  });

  it("gives the screen's height when the picture fits, and the picture's when it is taller", () => {
    expect(layoutFocus(around(null, ["a"]), wide, smallPanel, settings).height).toBe(1000);
    // The panel reaches 300 above its middle, and the child below it at 350 has 50 of room, so the picture is 700
    // tall. With the margins of 10 the page needs 720.
    const tall = layoutFocus(around(null, ["a"]), { width: 1600, height: 400 }, { width: 300, height: 600 }, settings);
    expect(tall.height).toBe(720);
    expect(tall.centre.y).toBe(310);
  });

  it("keeps a stacked panel centred on a narrow screen, however wide the room beside a ring node is", () => {
    const wideLabels = { ...settings, nodeRoomAcross: 300 };
    const phone = { width: 360, height: 800 };
    const layout = layoutFocus(around("p", ["a", "b", "c"]), phone, { width: 320, height: 120 }, wideLabels);
    expect(layout.centre.x).toBe(180);
  });

  it("stacks the neighbours on a narrow screen, the parent above and children in rows below", () => {
    const phone = { width: 360, height: 800 };
    const layout = layoutFocus(around("p", ["a", "b", "c", "d", "e"]), phone, { width: 320, height: 120 }, settings);
    const [parent, ...children] = layout.neighbours;
    expect(parent!.x).toBeCloseTo(layout.centre.x);
    expect(parent!.y).toBeCloseTo(layout.centre.y - 110);
    // 340 pixels hold 3 columns of 100, so 5 children make a row of 3 and a row of 2.
    expect(children.slice(0, 3).map((child) => child.y)).toEqual([children[0]!.y, children[0]!.y, children[0]!.y]);
    expect(children[3]!.y - children[0]!.y).toBe(80);
    expect(children[1]!.x).toBeCloseTo(layout.centre.x);
    expect(children[3]!.x).toBeCloseTo(layout.centre.x - 50);
  });

  it("keeps every neighbour inside the screen", () => {
    for (const viewport of [wide, { width: 900, height: 600 }, { width: 380, height: 700 }]) {
      const layout = layoutFocus(around("p", ["a", "b", "c", "d", "e"]), viewport, { width: 340, height: 140 }, settings);
      for (const node of layout.neighbours) {
        expect(node.x).toBeGreaterThan(0);
        expect(node.x).toBeLessThan(viewport.width);
        expect(node.y).toBeGreaterThan(0);
        expect(node.y).toBeLessThan(viewport.height);
      }
    }
  });

  it("fans a neighbour's satellites out on its far side from the centre", () => {
    const layout = layoutFocus(around(null, ["a"], { a: ["s1", "s2", "s3"] }), wide, smallPanel, settings);
    const owner = layout.neighbours[0]!;
    expect(layout.satellites.map((node) => node.ownerId)).toEqual(["a", "a", "a"]);
    for (const satellite of layout.satellites) {
      expect(Math.hypot(satellite.x - owner.x, satellite.y - owner.y)).toBeCloseTo(80);
      expect(satellite.y).toBeGreaterThan(owner.y - 1e-9);
    }
    // The middle satellite carries straight on from the centre through its owner.
    expect(layout.satellites[1]!.x).toBeCloseTo(owner.x);
  });

  it("leaves the satellites out when they do not fit across the screen, before giving up the ring", () => {
    const viewport = { width: 220, height: 1000 };
    const layout = layoutFocus(around("p", ["a"], { a: ["s1", "s2", "s3", "s4", "s5"] }), viewport, smallPanel, settings);
    expect(layout.satellites).toEqual([]);
    expect(layout.neighbours[1]!.y).toBeGreaterThan(layout.centre.y);
  });

  it("leaves the satellites out when they do not fit down the screen, and keeps the ring", () => {
    const viewport = { width: 1600, height: 300 };
    const layout = layoutFocus(around(null, ["a"], { a: ["s1", "s2", "s3"] }), viewport, smallPanel, settings);
    expect(layout.satellites).toEqual([]);
    expect(layout.neighbours[0]!.x).toBeCloseTo(layout.centre.x);
    expect(layout.neighbours[0]!.y).toBeGreaterThan(layout.centre.y);
  });

  it("fans satellite labels out wider than their satellites and moves the owner's label beside its fan", () => {
    const layout = layoutFocus(around(null, ["a", "b"], { a: ["s1", "s2", "s3"] }), wide, smallPanel, settings);
    const [owner, plain] = layout.neighbours;
    // The owner hangs straight down, so its label turns a quarter round to its right side.
    expect(owner!.labelAngle).toBeCloseTo(owner!.angle - Math.PI / 2);
    expect(plain!.labelAngle).toBe(plain!.angle);
    const [first, middle, last] = layout.satellites;
    expect(middle!.labelAngle).toBeCloseTo(owner!.angle);
    // Three satellites 0.5 apart span 1, so their labels are spread to a half circle, up to three times: 3 here.
    expect(Math.abs(first!.labelAngle - owner!.angle)).toBeCloseTo(1.5);
    expect(Math.abs(last!.labelAngle - owner!.angle)).toBeCloseTo(1.5);
  });

  it("spreads the labels of a wide fan only enough to fill a half circle", () => {
    const wideFan = { ...settings, satelliteStep: 0.6, satelliteMaxSpread: 2.4 };
    const layout = layoutFocus(around(null, ["a"], { a: ["s1", "s2", "s3", "s4", "s5"] }), wide, smallPanel, wideFan);
    const owner = layout.neighbours[0]!;
    // Five satellites 0.6 apart span 2.4, so the outer labels turn a quarter circle from the middle.
    expect(layout.satellites[0]!.labelAngle - owner.angle).toBeCloseTo(-Math.PI / 2);
    expect(layout.satellites[4]!.labelAngle - owner.angle).toBeCloseTo(Math.PI / 2);
  });

  it("puts the label of a node above the panel on its side facing the middle of the screen", () => {
    // Without a parent three children sit straight down, upper left and upper right, each with a fan.
    const fans = { a: ["s1", "s2"], b: ["s3", "s4"], c: ["s5", "s6"] };
    const [below, upperLeft, upperRight] = layoutFocus(around(null, ["a", "b", "c"], fans), wide, smallPanel, settings).neighbours;
    expect(upperLeft!.y).toBeLessThan(500);
    expect(upperRight!.y).toBeLessThan(500);
    expect(upperLeft!.labelAngle).toBe(0);
    expect(upperRight!.labelAngle).toBe(Math.PI);
    // The node below the panel keeps the quarter turn, never pointing back up at the panel.
    expect(Math.sin(below!.labelAngle)).toBeGreaterThanOrEqual(-1e-9);
  });

  it("keeps satellites inside the screen", () => {
    const layout = layoutFocus(around("p", ["a", "b", "c"], { p: ["x", "y"], a: ["s1", "s2"], b: ["s3", "s4"] }), wide, smallPanel, nudged);
    for (const node of layout.satellites) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(wide.width);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(wide.height);
    }
  });
});

describe("layoutFocus nudges", () => {
  const neighbours = around("p", ["a", "b", "c", "d", "e"], { a: ["s1", "s2"] });

  it("puts every node in the same spot every time", () => {
    const first = layoutFocus(neighbours, wide, smallPanel, nudged);
    const second = layoutFocus(neighbours, wide, smallPanel, nudged);
    expect(second).toEqual(first);
  });

  it("moves nodes off their even places by no more than the limits", () => {
    const even = layoutFocus(neighbours, wide, smallPanel, settings);
    const moved = layoutFocus(neighbours, wide, smallPanel, nudged);
    expect(moved.neighbours).not.toEqual(even.neighbours);
    moved.neighbours.forEach((node, index) => {
      const plain = even.neighbours[index]!;
      expect(Math.abs(node.angle - plain.angle)).toBeLessThanOrEqual(0.2 + 1e-9);
      const distance = Math.hypot(node.x - moved.centre.x, node.y - moved.centre.y);
      const plainDistance = Math.hypot(plain.x - even.centre.x, plain.y - even.centre.y);
      expect(distance / plainDistance).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(distance / plainDistance).toBeLessThanOrEqual(1.15 + 1e-9);
    });
  });

  it("never turns a node more than a quarter of the space between slots", () => {
    const crowded = around(null, Array.from({ length: 12 }, (_, index) => `n${index}`));
    const layout = layoutFocus(crowded, { width: 4000, height: 4000 }, smallPanel, { ...nudged, angleJitter: 3 });
    const quarter = (2 * Math.PI) / 12 / 4;
    layout.neighbours.forEach((node, index) => {
      const slot = Math.PI / 2 + (index / 12) * 2 * Math.PI;
      expect(Math.abs(node.angle - slot)).toBeLessThanOrEqual(quarter + 1e-9);
    });
  });
});

describe("nudge", () => {
  it("is the same for the same id and purpose, between -1 and 1", () => {
    expect(nudge("project:a", "angle")).toBe(nudge("project:a", "angle"));
    expect(nudge("project:a", "angle")).not.toBe(nudge("project:b", "angle"));
    for (const id of ["a", "b", "project:org-events", "x".repeat(50)]) {
      expect(Math.abs(nudge(id, "distance"))).toBeLessThanOrEqual(1);
    }
  });
});
