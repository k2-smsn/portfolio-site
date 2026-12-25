import type { Random } from "./network-types";

// Random numbers that are the same every time for the same seed. This is the public domain mulberry32 generator, which
// mixes the bits of a counter.
export function seededRandom(seed: number): Random {
  let counter = seed;
  return () => {
    counter = (counter + 0x6d2b79f5) | 0;
    let mixed = Math.imul(counter ^ (counter >>> 15), 1 | counter);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
