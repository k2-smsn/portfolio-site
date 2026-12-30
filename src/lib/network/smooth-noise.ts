import { seededRandom } from "./seeded-random";

// A random curve that never repeats and stays between -1 and 1. Every whole number has a random height, and the curve runs
// past them without touching them. This is a cubic B-spline. It has no corners, and it does not stop at every whole number
// as a curve from height to height would, so what moves along it never halts. The same seed always gives the same curve.
export function smoothNoise(seed: number, at: number): number {
  const before = Math.floor(at);
  return weightsAt(at - before).reduce((sum, weight, index) => sum + weight * heightAt(seed, before - 1 + index), 0);
}

// How much the two heights before a place and the two after it count there. They always add up to 1.
function weightsAt(share: number): number[] {
  const left = 1 - share;
  return [left ** 3, 4 - 3 * share * share * (2 - share), 4 - 3 * left * left * (2 - left), share ** 3].map((weight) => weight / 6);
}

// Large odd numbers that keep the seeds of neighbouring whole numbers far apart.
const SEED_STEP = 2654435761;
const PLACE_STEP = 1597334677;

function heightAt(seed: number, place: number): number {
  return seededRandom(Math.imul(seed, SEED_STEP) ^ Math.imul(place, PLACE_STEP))() * 2 - 1;
}
