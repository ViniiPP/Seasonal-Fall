import { describe, expect, it } from 'vitest';
import { clamp, pickRandom, resolveRange } from '../src/core/random';

describe('random helpers', () => {
  it('returns the exact number when given a scalar range', () => {
    expect(resolveRange(42)).toBe(42);
  });

  it('returns a value inside the range even when min and max are reversed', () => {
    for (let i = 0; i < 50; i++) {
      const value = resolveRange([10, 2]);
      expect(value).toBeGreaterThanOrEqual(2);
      expect(value).toBeLessThanOrEqual(10);
    }
  });

  it('picks an element belonging to the input array', () => {
    const items = ['maple', 'snowflake', 'petal'] as const;
    expect(items).toContain(pickRandom(items));
  });

  it('throws when trying to pick from an empty array', () => {
    expect(() => pickRandom([])).toThrow();
  });

  it('clamps values within bounds', () => {
    expect(clamp(-2, 0, 1)).toBe(0);
    expect(clamp(0.5, 0, 1)).toBe(0.5);
    expect(clamp(5, 0, 1)).toBe(1);
  });
});
