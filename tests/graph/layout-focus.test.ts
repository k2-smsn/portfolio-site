import { describe, expect, it } from "vitest";
import { labelSide } from "../../src/lib/graph/graph-math";
import { layoutFocus } from "../../src/lib/graph/layout-focus";
import { nudge } from "../../src/lib/graph/nudge";
import type { Neighbours } from "../../src/lib/graph/graph-types";

// Nudges are off here, so positions can be checked exactly. The tests at the end turn them on. Every label is one
// full line 40 wide and 40 tall, so a node reaches 50 on its label's side, 10 for itself and 40 for the label.
const settings = {
  ringGap: 50,
  minRingRadius: 150,
  ringStretch: 1,
  nodeReach: 10,
  nodeLabel: { width: 40, lineHeight: 40, charsPerLine: 10 },
  labelClearance: 5,
  margin: 10,
  hintRoom: 0,
  stackColumn: 100,
  stackRow: 80,
  cardRowGap: 30,
  cardGap: 20,
  angleJitter: 0,
  distanceJitter: 0,
  satelliteDistance: 80,
  satelliteStep: 0.5,
  satelliteMaxSpread: 2,
  satelliteJitter: 0,
  satelliteReach: 10,
  satelliteLabel: { width: 40, lineHeight: 40, charsPerLine: 10, gap: 10 },
};
const LABEL = "ten letter";
const nudged = { ...settings, angleJitter: 0.2, distanceJitter: 0.15, satelliteJitter: 0.1 };

function around(
  parentId: string | null,
  childIds: string[],
  satelliteIds: Record<string, string[]> = {},
  cardIds: string[] = [],
): Neighbours {
  const ids = [...(parentId ? [parentId] : []), ...childIds, ...Object.values(satelliteIds).flat()];
  return { parentId, childIds, satelliteIds, cardIds, labels: Object.fromEntries(ids.map((id) => [id, LABEL])) };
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
    const layout = layoutFocus(around("p", ["a"]), wide, panel, settings);
    const parent = layout.neighbours[0]!;
    // The parent's label sits above it, so the parent reaches 50 up.
    expect(parent.y - 50).toBeGreaterThanOrEqual(settings.margin - 1e-9);
  });

  it("moves the picture up to keep the hint room at the bottom clear", () => {
    const withHint = { ...settings, hintRoom: 40 };
    const viewport = { width: 1600, height: 600 };
    const layout = layoutFocus(around(null, ["a"]), viewport, { width: 300, height: 100 }, withHint);
    // The child hangs 150 below the panel's middle and its room reaches 50 further, while the panel reaches 50 above
    // the middle. Centred on a 600 pixel screen the picture ends at 500, inside the 550 limit, so it stays centred.
    expect(layout.neighbours[0]!.y + 50).toBeCloseTo(500);
    const short = layoutFocus(around(null, ["a"]), { width: 1600, height: 400 }, { width: 300, height: 100 }, withHint);
    expect(short.neighbours[0]!.y + 50).toBeCloseTo(400 - withHint.margin - withHint.hintRoom);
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
    const wideLabels = { ...settings, nodeLabel: { ...settings.nodeLabel, width: 300 } };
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
    // Without a parent three children sit straight down, upper left and upper right, each with a fan. A short panel
    // leaves the upper two clear above its top edge, label and all.
    const fans = { a: ["s1", "s2"], b: ["s3", "s4"], c: ["s5", "s6"] };
    const shortPanel = { width: 100, height: 60 };
    const [below, upperLeft, upperRight] = layoutFocus(around(null, ["a", "b", "c"], fans), wide, shortPanel, settings).neighbours;
    expect(upperLeft!.y).toBeLessThan(500);
    expect(upperRight!.y).toBeLessThan(500);
    expect(upperLeft!.labelAngle).toBe(0);
    expect(upperRight!.labelAngle).toBe(Math.PI);
    // The node below the panel keeps the quarter turn, never pointing back up at the panel.
    expect(Math.sin(below!.labelAngle)).toBeGreaterThanOrEqual(-1e-9);
  });

  it("puts the label of a node beside the panel near its top edge above the node, not beside the panel", () => {
    // A tall panel puts the upper nodes beside it rather than above it, so a label facing the middle would run into it.
    const tallPanel = { width: 100, height: 260 };
    const fans = { a: ["s1", "s2"], b: ["s3", "s4"], c: ["s5", "s6"] };
    const layout = layoutFocus(around(null, ["a", "b", "c"], fans), wide, tallPanel, settings);
    const [, upperLeft, upperRight] = layout.neighbours;
    for (const node of [upperLeft!, upperRight!]) {
      expect(node.y).toBeLessThan(layout.centre.y);
      expect(node.y).toBeGreaterThan(layout.centre.y - tallPanel.height / 2);
      expect(labelSide(node.labelAngle)).toBe("top");
    }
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

describe("layoutFocus cards", () => {
  const card = { width: 200, height: 120 };

  function cardBox(node: { x: number; y: number }, size = card) {
    return { left: node.x - size.width / 2, right: node.x + size.width / 2, top: node.y - size.height / 2, bottom: node.y + size.height / 2 };
  }

  it("puts a single card straight below the panel, its top edge the card row gap away", () => {
    // The panel reaches 50 below its middle, so the card's top edge sits 30 below that and its middle 60 further.
    const layout = layoutFocus(around(null, ["a"], {}, ["a"]), wide, smallPanel, settings, card);
    const child = layout.neighbours[0]!;
    expect(child.x).toBeCloseTo(layout.centre.x);
    expect(child.y - layout.centre.y).toBeCloseTo(140);
  });

  it("puts two cards side by side, equally close to the panel, however the ring is stretched and nudged", () => {
    const stretched = { ...nudged, ringStretch: 1.5 };
    const layout = layoutFocus(around("p", ["a", "b"], {}, ["a", "b"]), wide, smallPanel, stretched, card);
    const [parent, first, second] = layout.neighbours;
    expect(parent!.y).toBeLessThan(layout.centre.y);
    for (const node of [first!, second!]) expect(cardBox(node).top).toBeCloseTo(layout.centre.y + 50 + 30);
    // The gap of 20 between the cards is right below the middle of the panel.
    expect(cardBox(first!).right).toBeCloseTo(layout.centre.x - 10);
    expect(cardBox(second!).left).toBeCloseTo(layout.centre.x + 10);
  });

  it("keeps the parent's satellites above the panel with the cards below it", () => {
    const layout = layoutFocus(around("p", ["a", "b"], { p: ["x", "y"] }, ["a", "b"]), wide, smallPanel, settings, card);
    expect(layout.satellites.map((node) => node.id)).toEqual(["x", "y"]);
    for (const satellite of layout.satellites) expect(satellite.y).toBeLessThan(layout.neighbours[0]!.y);
  });

  it("keeps every card inside the screen", () => {
    const panel = { width: 300, height: 150 };
    for (const viewport of [wide, { width: 1000, height: 700 }, { width: 380, height: 900 }]) {
      const layout = layoutFocus(around("p", ["a", "b"], { p: ["x", "y"] }, ["a", "b"]), viewport, panel, settings, card);
      for (const node of layout.neighbours.filter((neighbour) => !neighbour.isParent)) {
        const box = cardBox(node);
        expect(box.left).toBeGreaterThanOrEqual(settings.margin - 1e-9);
        expect(box.right).toBeLessThanOrEqual(viewport.width - settings.margin + 1e-9);
        expect(box.top).toBeGreaterThanOrEqual(settings.margin - 1e-9);
      }
    }
  });

  it("stacks cards one per row on a phone, each a card gap below the last", () => {
    const phone = { width: 360, height: 900 };
    const layout = layoutFocus(around("p", ["a", "b"], {}, ["a", "b"]), phone, { width: 320, height: 120 }, settings, card);
    const [, first, second] = layout.neighbours;
    expect(first!.x).toBeCloseTo(layout.centre.x);
    expect(second!.x).toBeCloseTo(layout.centre.x);
    // The first card's top edge is the card row gap below the panel, and the second sits a card and a gap lower.
    expect(cardBox(first!).top).toBeCloseTo(layout.centre.y + 60 + 30);
    expect(second!.y - first!.y).toBeCloseTo(140);
  });

  it("puts stacked cards side by side when two fit across, without touching", () => {
    // 420 across holds two cards of 200 with a gap of 20 between them.
    const layout = layoutFocus(around("p", ["a", "b"], {}, ["a", "b"]), { width: 440, height: 900 }, { width: 400, height: 120 }, settings, card);
    const [, first, second] = layout.neighbours;
    expect(first!.y).toBeCloseTo(second!.y);
    expect(cardBox(second!).left - cardBox(first!).right).toBeCloseTo(20);
  });
});

describe("layoutFocus centred content", () => {
  const card = { width: 200, height: 120 };
  const branch = around("p", ["a", "b"], {}, ["a", "b"]);

  it("puts the panel and its cards, taken together, in the exact middle of the screen", () => {
    // The panel reaches 50 up and the cards end 200 down, so the content is 250 tall and starts at 375.
    const layout = layoutFocus(branch, wide, smallPanel, settings, card);
    expect(layout.centre).toEqual({ x: 800, y: 425 });
    expect(layout.neighbours[1]!.y + 60).toBeCloseTo(1000 - 375);
    expect(layout.height).toBe(1000);
  });

  it("puts a panel with only a parent in the exact middle of the screen", () => {
    for (const height of [400, 700, 1000]) {
      expect(layoutFocus(around("p", []), { width: 1600, height }, { width: 600, height: 300 }, settings).centre).toEqual({ x: 800, y: height / 2 });
    }
  });

  it("puts the parent straight above the panel with its label on top where there is room", () => {
    const layout = layoutFocus(around("p", []), wide, smallPanel, nudged);
    const parent = layout.neighbours[0]!;
    expect(parent.x).toBeCloseTo(800);
    expect(layout.centre.y - parent.y).toBeCloseTo(50 + 50);
    expect(labelSide(parent.labelAngle)).toBe("top");
  });

  it("moves the parent closer in little room, with its label on the right and the two centred together", () => {
    // The panel leaves 60 above it, so the parent sits halfway up that, and its label would reach past the top.
    const layout = layoutFocus(around("p", []), { width: 1600, height: 420 }, { width: 600, height: 300 }, settings);
    const parent = layout.neighbours[0]!;
    expect(parent.y).toBeCloseTo(30);
    expect(labelSide(parent.labelAngle)).toBe("right");
    // The node reaches 10 to the left, and 10 and a label of 40 to the right.
    expect((parent.x - 10 + parent.x + 50) / 2).toBeCloseTo(800);
  });

  it("bends the parent to the left only as far as its satellites need", () => {
    const view = around("p", ["a", "b"], { p: ["x", "y"] }, ["a", "b"]);
    const roomy = layoutFocus(view, wide, smallPanel, settings, card);
    expect(roomy.satellites).toHaveLength(2);
    expect(roomy.neighbours[0]!.x).toBeCloseTo(800);
    const short = layoutFocus(view, { width: 1600, height: 600 }, smallPanel, settings, card);
    expect(short.satellites).toHaveLength(2);
    expect(short.neighbours[0]!.x).toBeLessThan(750);
    // The bend makes the room, so the content still keeps the middle.
    expect(short.centre).toEqual({ x: 800, y: 225 });
    for (const node of short.satellites) expect(node.y).toBeGreaterThan(0);
  });

  it("leaves the satellites out where they fit at no bend, and keeps the parent straight above", () => {
    const view = around("p", ["a", "b"], { p: ["x", "y"] }, ["a", "b"]);
    const layout = layoutFocus(view, { width: 440, height: 600 }, smallPanel, settings, card);
    expect(layout.satellites).toEqual([]);
    expect(layout.neighbours[0]!.x).toBeCloseTo(220);
  });

  it("starts content that leaves no room for the parent at the top, and lets the page scroll", () => {
    // The parent reaches 100 above the panel, label included, and the cards end 200 below its middle, so with the
    // margins the picture is 370 tall.
    const layout = layoutFocus(branch, { width: 1600, height: 260 }, smallPanel, settings, card);
    expect(layout.height).toBe(370);
    expect(layout.centre.y).toBeCloseTo(160);
    expect(layout.neighbours[0]!.y).toBeCloseTo(60);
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
