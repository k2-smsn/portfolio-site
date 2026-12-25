import { seededRandom } from "./seeded-random";

// A random curve that never repeats: it has a random height from -1 to 1 at every whole number and runs softly from one
// to the next. The same seed always gives the same curve.
export function smoothNoise(seed: number, at: number): number {
  const before = Math.floor(at);
  const share = at - before;
  const soft = share * share * (3 - 2 * share);
  return heightAt(seed, before) * (1 - soft) + heightAt(seed, before + 1) * soft;
}

// Large odd numbers that keep the seeds of neighbouring whole numbers far apart.
const SEED_STEP = 2654435761;
const PLACE_STEP = 1597334677;

function heightAt(seed: number, place: number): number {
  return seededRandom(Math.imul(seed, SEED_STEP) ^ Math.imul(place, PLACE_STEP))() * 2 - 1;
}
