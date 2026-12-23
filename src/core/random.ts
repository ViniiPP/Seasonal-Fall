import type { Range } from './types';

/** Generates a pseudo-random number in `[min, max)`. */
export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Resolves a fixed number or `[min, max]` range to a concrete value. */
export function resolveRange(range: Range): number {
  if (typeof range === 'number') {
    return range;
  }
  const [min, max] = range;
  return min <= max ? randomBetween(min, max) : randomBetween(max, min);
}

/** Picks a random element from a non-empty array. */
export function pickRandom<T>(items: readonly T[]): T {
  const index = Math.floor(Math.random() * items.length);
  const item = items[index];
  if (item === undefined) {
    throw new Error('Cannot pick a random element from an empty list.');
  }
  return item;
}

/** Clamps a numeric value between `min` and `max`. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
