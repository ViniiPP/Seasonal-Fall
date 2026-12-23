import { describe, expect, it } from 'vitest';
import {
  createParticle,
  MAX_SPEED_LEVEL,
  MIN_SPEED_LEVEL,
  resolveOptions,
  resolveParticleSpeed,
} from '../src/core/particle';
import { SEASON_LIST, SEASON_PRESETS } from '../src/core/presets';

describe('presets and resolveOptions', () => {
  it('maps each season to its exact shapes with no dots or circles', () => {
    expect(SEASON_PRESETS.spring.variants.map((v) => v.shape)).toEqual(['leaf', 'blossom']);
    expect(SEASON_PRESETS.summer.variants.map((v) => v.shape)).toEqual(['palm']);
    expect(SEASON_PRESETS.autumn.variants.map((v) => v.shape)).toEqual(['maple']);
    expect(SEASON_PRESETS.winter.variants.map((v) => v.shape)).toEqual(['snowflake']);
  });

  it('defines non-empty color palettes and valid 0–10 speed levels for every season', () => {
    for (const season of SEASON_LIST) {
      const preset = SEASON_PRESETS[season];
      expect(preset.count).toBeGreaterThan(0);
      expect(preset.speed).toBeGreaterThanOrEqual(MIN_SPEED_LEVEL);
      expect(preset.speed).toBeLessThanOrEqual(MAX_SPEED_LEVEL);
      expect(preset.variants.length).toBeGreaterThan(0);
      for (const variant of preset.variants) {
        expect(variant.colors.length).toBeGreaterThan(0);
      }
    }
  });

  it('merges user overrides and supports decimal speed levels on the 0–10 scale', () => {
    const resolved = resolveOptions({
      season: 'winter',
      count: 60,
      speed: 4.3,
      opacity: 1.5,
    });

    expect(resolved.season).toBe('winter');
    expect(resolved.variants.map((v) => v.shape)).toEqual(['snowflake']);
    expect(resolved.customColors).toEqual([]);
    expect(resolved.count).toBe(60);
    expect(resolved.speed).toBe(4.3);
    expect(resolved.opacity).toBe(1);
    expect(resolved.followScroll).toBe(true);
  });

  it('clamps speed levels within 0 to 10', () => {
    expect(resolveOptions({ speed: -2 }).speed).toBe(0);
    expect(resolveOptions({ speed: 15 }).speed).toBe(10);
    expect(resolveParticleSpeed(1, 1)).toBeLessThan(resolveParticleSpeed(2, 1));
    expect(resolveParticleSpeed(0.5, 1)).toBeLessThan(resolveParticleSpeed(1, 1));
    expect(resolveParticleSpeed(5.5, 1)).toBeGreaterThan(resolveParticleSpeed(4.3, 1));
  });

  it('allows disabling scroll continuity explicitly', () => {
    const resolved = resolveOptions({ season: 'winter', followScroll: false });
    expect(resolved.followScroll).toBe(false);
  });

  it('defaults zIndex to 9999 in both full-page and container modes', () => {
    expect(resolveOptions({ season: 'autumn' }, true).zIndex).toBe(9999);
    expect(resolveOptions({ season: 'autumn' }, false).zIndex).toBe(9999);
    expect(resolveOptions({ season: 'autumn', zIndex: 0 }, false).zIndex).toBe(0);
  });

  it('uses custom colors when provided and falls back to variant palettes otherwise', () => {
    const custom = resolveOptions({ season: 'autumn', colors: ['#111111'] });
    const particle = createParticle(custom, 800, 600, false);
    expect(particle.color).toBe('#111111');
    expect(particle.shape).toBe('maple');

    const fallback = resolveOptions({ season: 'summer', colors: [] });
    const palmParticle = createParticle(fallback, 800, 600, false);
    expect(palmParticle.shape).toBe('palm');
    expect(SEASON_PRESETS.summer.variants[0]?.colors).toContain(palmParticle.color);
  });
});
