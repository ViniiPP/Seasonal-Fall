import React, { useEffect, useRef, type CSSProperties } from 'react';
import { SeasonalFall as SeasonalFallEngine } from './core/engine';
import type { SeasonalFallOptions } from './core/types';

export { SEASON_LIST, SEASON_PRESETS } from './core/presets';
export type {
  Range,
  Season,
  SeasonalFallOptions,
  SeasonPreset,
  SeasonShape,
  SeasonShapeVariant,
} from './core/types';

/** Props accepted by the `<SeasonalFall />` React component. */
export interface SeasonalFallProps extends Omit<SeasonalFallOptions, 'container'> {
  /**
   * When `true` (default), renders across the entire viewport (`position: fixed`).
   * Set to `false` to fill its nearest positioned parent element instead.
   */
  fullScreen?: boolean;
  /** Optional CSS class applied to the wrapper element (container mode only). */
  className?: string;
  /** Optional inline styles merged onto the wrapper element (container mode only). */
  style?: CSSProperties;
}

const CONTAINER_WRAPPER_STYLE: CSSProperties = {
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
};

/**
 * React wrapper around the `SeasonalFall` Canvas 2D engine.
 * Safe for SSR: initialization happens only after mount in the browser.
 */
export function SeasonalFall({
  fullScreen = true,
  className,
  style,
  season,
  count,
  speed,
  colors,
  size,
  opacity,
  zIndex,
  followScroll,
  respectReducedMotion,
  autoStart,
}: SeasonalFallProps): React.ReactElement | null {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SeasonalFallEngine | null>(null);

  useEffect(() => {
    const container = fullScreen ? undefined : (wrapperRef.current ?? undefined);
    if (!fullScreen && !container) {
      return;
    }

    const engine = new SeasonalFallEngine({
      container,
      season,
      count,
      speed,
      colors,
      size,
      opacity,
      zIndex,
      followScroll,
      respectReducedMotion,
      autoStart,
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Lifecycle is bound strictly to fullScreen/container mounting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullScreen]);

  useEffect(() => {
    engineRef.current?.update({
      season,
      count,
      speed,
      colors,
      size,
      opacity,
      zIndex,
      followScroll,
      respectReducedMotion,
      autoStart,
    });
  }, [
    season,
    count,
    speed,
    colors,
    size,
    opacity,
    zIndex,
    followScroll,
    respectReducedMotion,
    autoStart,
  ]);

  if (fullScreen) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className={className}
      style={{ ...CONTAINER_WRAPPER_STYLE, ...style }}
      aria-hidden="true"
    />
  );
}
