import { describe, expect, it } from "vitest";
import { fitNodes } from "../../src/lib/network/fit-nodes";
import { bandSettings, edgeSettings, half, testSettings } from "./test-settings";

describe("fitNodes", () => {
  it("places nodes in proportion to the area", () => {
    const nodes = fitNodes([], { width: 1000, height: 1000 }, testSettings, half);
    expect(nodes).toHaveLength(50);
  });

  it("never goes below the minimum or above the maximum", () => {
    expect(fitNodes([], { width: 100, height: 100 }, testSettings, half)).toHaveLength(10);
    expect(fitNodes([], { width: 5000, height: 5000 }, testSettings, half)).toHaveLength(100);
  });

  it("keeps the existing nodes when the area grows", () => {
    const before = fitNodes([], { width: 1000, height: 400 }, testSettings, half);
    const after = fitNodes(before, { width: 1000, height: 1000 }, testSettings, half);
    expect(after).toHaveLength(50);
    expect(after.slice(0, before.length)).toEqual(before);
  });

  it("drops the extra nodes when the area shrinks, and keeps the rest on screen", () => {
    const before = fitNodes([], { width: 1000, height: 1000 }, testSettings, half);
    const after = fitNodes(before, { width: 1000, height: 400 }, testSettings, half);
    expect(after).toEqual(before.slice(0, 20).map((node) => ({ ...node, y: 400 })));
  });

  it("starts new nodes inside the area at a cruising speed", () => {
    const [node] = fitNodes([], { width: 800, height: 600 }, testSettings, half);
    expect(node).toMatchObject({ x: 195, y: 300 });
    expect(Math.hypot(node!.vx, node!.vy)).toBeCloseTo(15);
  });

  it("counts only the area of the sides when the band is clear", () => {
    const nodes = fitNodes([], { width: 1000, height: 1000 }, bandSettings, half);
    expect(nodes).toHaveLength(25);
  });

  it("starts new nodes on a side, the margin away from the band", () => {
    const [left, right] = fitNodes([], { width: 800, height: 600 }, bandSettings, half);
    expect(left!.x).toBe(95);
    expect(right!.x).toBe(705);
  });

  it("splits a new web evenly between the sides", () => {
    const nodes = fitNodes([], { width: 1000, height: 1000 }, bandSettings, Math.random);
    const left = nodes.filter((node) => node.x < 500).length;
    expect(nodes).toHaveLength(25);
    expect(left).toBe(13);
  });

  it("adds nodes to the emptier side when the screen grows", () => {
    const lopsided = Array.from({ length: 10 }, (_, index) => ({ x: 900, y: 100 + index * 50, vx: 0, vy: 0 }));
    const nodes = fitNodes(lopsided, { width: 1000, height: 1000 }, bandSettings, Math.random);
    const added = nodes.slice(10);
    expect(added).toHaveLength(15);
    expect(added.filter((node) => node.x < 500)).toHaveLength(13);
    expect(nodes.filter((node) => node.x > 500)).toHaveLength(12);
  });

  it("starts new nodes inside the inset from the screen edges", () => {
    const nodes = fitNodes([], { width: 800, height: 600 }, edgeSettings, () => 0);
    expect(nodes[0]).toMatchObject({ x: 20, y: 20 });
  });

  it("moves a kept node back inside the inset after the screen shrinks", () => {
    const kept = { x: 900, y: 700, vx: 5, vy: 0 };
    const [node] = fitNodes([kept], { width: 800, height: 600 }, edgeSettings, half);
    expect(node).toEqual({ ...kept, x: 780, y: 580 });
  });

  it("moves a kept node out of the band after a resize", () => {
    const kept = { x: 450, y: 100, vx: 5, vy: 0 };
    const [node] = fitNodes([kept], { width: 1000, height: 1000 }, bandSettings, half);
    expect(node).toEqual({ ...kept, x: 240 });
  });
});
