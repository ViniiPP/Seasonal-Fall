/** A fixed numeric value or an inclusive `[min, max]` range sampled per particle. */
export type Range = number | readonly [number, number];

/** Supported seasons of the year. */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

/** Internal vector shapes used across the four seasons (no dot/circle particles). */
export type SeasonShape = 'leaf' | 'blossom' | 'palm' | 'maple' | 'snowflake';

/** A shape paired with its dedicated color palette inside a season preset. */
export interface SeasonShapeVariant {
  shape: SeasonShape;
  colors: readonly string[];
}

/** Default visual and motion preset for a specific season. */
export interface SeasonPreset {
  variants: readonly SeasonShapeVariant[];
  count: number;
  size: Range;
  /** Default fall speed on the 0–10 scale (decimals supported, e.g. `1.5`, `2.1`). */
  speed: number;
  sway: Range;
  rotationSpeed: Range;
  opacity: number;
  tumble: boolean;
}

/** Public configuration options for `SeasonalFall`. */
export interface SeasonalFallOptions {
  /**
   * Element to contain the animation canvas.
   * When omitted, the canvas covers the full viewport (`position: fixed`).
   */
  container?: HTMLElement;
  /** Season preset to display. Defaults to `'autumn'`. */
  season?: Season;
  /** Number of active particles on screen. */
  count?: number;
  /**
   * Fall speed on a 0–10 scale (decimals allowed, e.g. `0.5`, `1`, `2.1`, `5.5`).
   * Higher values fall faster.
   */
  speed?: number;
  /** Optional custom CSS colors replacing the season palette. */
  colors?: readonly string[];
  /** Optional particle size in CSS pixels. */
  size?: Range;
  /** Optional global opacity between 0 and 1. */
  opacity?: number;
  /** CSS `z-index` applied to the canvas element. */
  zIndex?: number;
  /**
   * In full-page mode, particles live in document coordinates so scrolling lets
   * you follow the same particle down the page. Defaults to `true`.
   */
  followScroll?: boolean;
  /** Pause animations when the user prefers reduced motion. Defaults to `true`. */
  respectReducedMotion?: boolean;
  /** Start animating immediately on instantiation. Defaults to `true`. */
  autoStart?: boolean;
}

/** Fully resolved options used internally by the engine and particle helpers. */
export interface ResolvedSeasonalFallOptions {
  season: Season;
  variants: readonly SeasonShapeVariant[];
  customColors: readonly string[];
  count: number;
  size: Range;
  speed: number;
  sway: Range;
  rotationSpeed: Range;
  opacity: number;
  tumble: boolean;
  zIndex: number;
  followScroll: boolean;
  respectReducedMotion: boolean;
  autoStart: boolean;
}

/** Internal simulation state for a single falling particle. */
export interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  speedFactor: number;
  sway: number;
  swayPhase: number;
  swaySpeed: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  shape: SeasonShape;
  color: string;
  alpha: number;
}
