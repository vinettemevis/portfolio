export const TAU = Math.PI * 2;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Goes from 0 to 1 between `start` and `end`, easing at both ends. */
export const smoothStep = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Scatters whole numbers evenly between 0 and 1. */
export const spread = (n: number, step = 0.61803) => (n * step) % 1;

/** A random number generator that repeats the same sequence for the same seed. */
export const seededRandom = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
