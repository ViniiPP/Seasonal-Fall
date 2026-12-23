import { SEASON_PRESETS } from './presets';
import { clamp, pickRandom, randomBetween, resolveRange } from './random';
import type {
  Particle,
  ResolvedSeasonalFallOptions,
  SeasonalFallOptions,
  Season,
} from './types';

export const MIN_SPEED_LEVEL = 0;
export const MAX_SPEED_LEVEL = 10;
const PIXELS_PER_SPEED_LEVEL = 0.6;

/** Converts a user-facing 0–10 speed level (decimals allowed) into pixels per 60 fps frame. */
export function resolveParticleSpeed(speedLevel: number, speedFactor: number): number {
  return clamp(speedLevel, MIN_SPEED_LEVEL, MAX_SPEED_LEVEL) * PIXELS_PER_SPEED_LEVEL * speedFactor;
}

/** Resolves partial user options merged with the selected season preset. */
export function resolveOptions(
  options: SeasonalFallOptions = {},
  isFullPage: boolean = !options.container,
): ResolvedSeasonalFallOptions {
  const season: Season = options.season ?? 'autumn';
  const preset = SEASON_PRESETS[season];
  const customColors = options.colors && options.colors.length > 0 ? options.colors : [];

  return {
    season,
    variants: preset.variants,
    customColors,
    count: Math.max(0, Math.round(options.count ?? preset.count)),
    size: options.size ?? preset.size,
    speed: clamp(options.speed ?? preset.speed, MIN_SPEED_LEVEL, MAX_SPEED_LEVEL),
    sway: preset.sway,
    rotationSpeed: preset.rotationSpeed,
    opacity: clamp(options.opacity ?? preset.opacity, 0, 1),
    tumble: preset.tumble,
    zIndex: options.zIndex ?? 9999,
    followScroll: options.followScroll ?? true,
    respectReducedMotion: options.respectReducedMotion ?? true,
    autoStart: options.autoStart ?? true,
  };
}

/** Creates a new particle distributed across the viewport or just above the top edge. */
export function createParticle(
  options: ResolvedSeasonalFallOptions,
  width: number,
  height: number,
  spawnFromTop: boolean,
): Particle {
  const size = Math.max(2, resolveRange(options.size));
  const y = spawnFromTop ? -size - randomBetween(0, height * 0.15) : randomBetween(0, height);
  const variant = pickRandom(options.variants);
  const palette = options.customColors.length > 0 ? options.customColors : variant.colors;
  const speedFactor = randomBetween(0.75, 1.25);

  return {
    x: randomBetween(-size, width + size),
    y,
    size,
    speed: resolveParticleSpeed(options.speed, speedFactor),
    speedFactor,
    sway: resolveRange(options.sway),
    swayPhase: randomBetween(0, Math.PI * 2),
    swaySpeed: randomBetween(0.015, 0.04),
    rotation: randomBetween(0, 360),
    rotationSpeed: resolveRange(options.rotationSpeed),
    tilt: randomBetween(0, Math.PI * 2),
    tiltSpeed: randomBetween(0.02, 0.05),
    shape: variant.shape,
    color: pickRandom(palette),
    alpha: randomBetween(0.75, 1),
  };
}

/** Advances a single particle by `dt` (where `1` equals one 60 fps frame). */
export function updateParticle(
  particle: Particle,
  options: ResolvedSeasonalFallOptions,
  width: number,
  height: number,
  dt: number,
): void {
  particle.swayPhase += particle.swaySpeed * dt;
  particle.x += Math.sin(particle.swayPhase) * particle.sway * dt;
  particle.y += particle.speed * dt;
  particle.rotation += particle.rotationSpeed * dt;

  if (options.tumble) {
    particle.tilt += particle.tiltSpeed * dt;
  }

  const margin = particle.size * 1.5;

  if (particle.y > height + margin) {
    particle.y = -margin;
    particle.x = randomBetween(-margin, width + margin);
    return;
  }

  if (particle.x > width + margin) {
    particle.x = -margin;
  } else if (particle.x < -margin) {
    particle.x = width + margin;
  }
}
