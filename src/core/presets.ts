import type { Season, SeasonPreset } from './types';

/** Ordered list of all supported seasons. */
export const SEASON_LIST: readonly Season[] = [
  'spring',
  'summer',
  'autumn',
  'winter',
];

/** Signature shape(s) and visual/motion preset for each season. */
export const SEASON_PRESETS: Record<Season, SeasonPreset> = {
  spring: {
    variants: [
      {
        shape: 'leaf',
        colors: ['#22c55e', '#4ade80', '#16a34a', '#84cc16'],
      },
      {
        shape: 'blossom',
        colors: ['#facc15', '#fde047', '#38bdf8', '#60a5fa', '#3b82f6'],
      },
    ],
    count: 35,
    size: [15, 27],
    speed: 1.8,
    sway: [0.5, 1.3],
    rotationSpeed: [-1.5, 1.5],
    opacity: 0.94,
    tumble: true,
  },
  summer: {
    variants: [
      {
        shape: 'palm',
        colors: ['#22c55e', '#16a34a', '#4ade80', '#15803d', '#65a30d'],
      },
    ],
    count: 28,
    size: [20, 34],
    speed: 1.6,
    sway: [0.5, 1.2],
    rotationSpeed: [-1.2, 1.2],
    opacity: 0.92,
    tumble: true,
  },
  autumn: {
    variants: [
      {
        shape: 'maple',
        colors: ['#facc15', '#fbbf24', '#f59e0b', '#f97316', '#ea580c', '#d97706'],
      },
    ],
    count: 30,
    size: [18, 34],
    speed: 2,
    sway: [0.4, 1.2],
    rotationSpeed: [-1.5, 1.5],
    opacity: 0.95,
    tumble: true,
  },
  winter: {
    variants: [
      {
        shape: 'snowflake',
        colors: ['#a3c4dc', '#bfdbfe', '#cbd5e1', '#93c5fd', '#dbeafe'],
      },
    ],
    count: 45,
    size: [14, 26],
    speed: 1.2,
    sway: [0.3, 0.9],
    rotationSpeed: [-0.8, 0.8],
    opacity: 0.92,
    tumble: false,
  },
};
