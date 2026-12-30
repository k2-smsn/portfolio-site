import { seededRandom } from "./seeded-random";

// A random curve that never repeats and stays between -1 and 1. Every whole number has a random height, and the curve runs
// past them without touching them. This is a cubic B-spline. It has no corners, and it does not stop at every whole number
// as a curve from height to height would, so what moves along it never halts. The same seed always gives the same curve.
// It runs a few hundred times on every frame, so the sum is written out instead of going through a list.
export function smoothNoise(seed: number, at: number): number {
  const before = Math.floor(at);
  const share = at - before;
  const left = 1 - share;
  return (
    outerWeight(left) * heightAt(seed, before - 1) +
    innerWeight(share) * heightAt(seed, before) +
    innerWeight(left) * heightAt(seed, before + 1) +
    outerWeight(share) * heightAt(seed, before + 2)
  );
}

// How much the heights around a place count there: the two next to it, by how far it is from them, and the two beyond
// those, by how far it is from the other side. The four always add up to 1.
function innerWeight(away: number): number {
  return (4 - 3 * away * away * (2 - away)) / 6;
}

function outerWeight(near: number): number {
  return (near * near * near) / 6;
}

// Large odd numbers that keep the seeds of neighbouring whole numbers far apart.
const SEED_STEP = 2654435761;
const PLACE_STEP = 1597334677;

function heightAt(seed: number, place: number): number {
  return seededRandom(Math.imul(seed, SEED_STEP) ^ Math.imul(place, PLACE_STEP))() * 2 - 1;
}
