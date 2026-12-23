import {
  createParticle,
  resolveOptions,
  resolveParticleSpeed,
  updateParticle,
} from './particle';
import { drawShape } from './shapes';
import type { Particle, ResolvedSeasonalFallOptions, SeasonalFallOptions } from './types';

const BASE_FRAME_MS = 1000 / 60;
const MAX_DELTA_FRAMES = 3;
const MAX_SCROLL_PAGES = 12;

function areListsEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

/**
 * Lightweight Canvas 2D engine that renders seasonal falling particles
 * either across the whole viewport (with document-scroll continuity by default)
 * or inside a specific container element.
 */
export class SeasonalFall {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly container: HTMLElement | undefined;
  private readonly isFullPage: boolean;

  private rawOptions: SeasonalFallOptions;
  private options: ResolvedSeasonalFallOptions;
  private particles: Particle[] = [];

  private width = 0;
  private height = 0;
  private docHeight = 0;
  private running = false;
  private rafId: number | null = null;
  private lastTimestamp = 0;

  private resizeObserver: ResizeObserver | undefined;
  private reducedMotionQuery: MediaQueryList | undefined;

  constructor(options: SeasonalFallOptions = {}) {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      throw new Error('SeasonalFall can only be initialized in a browser environment.');
    }

    this.container = options.container;
    this.isFullPage = !this.container;
    this.rawOptions = { ...options };
    this.options = resolveOptions(this.rawOptions, this.isFullPage);

    this.canvas = document.createElement('canvas');
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire a 2D rendering context for SeasonalFall.');
    }
    this.ctx = context;

    this.setupCanvas();
    this.resize();
    this.syncParticleCount(false);
    this.bindObservers();

    if (this.options.autoStart && !this.shouldStayStill()) {
      this.start();
    } else {
      this.draw();
    }
  }

  /** Starts or resumes the animation loop. */
  start(): void {
    if (this.running || this.shouldStayStill()) {
      return;
    }
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  /** Pauses the animation while preserving current particle positions. */
  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /** Updates options live without recreating the canvas element. */
  update(nextOptions: Omit<SeasonalFallOptions, 'container'>): void {
    const previous = this.options;
    this.rawOptions = { ...this.rawOptions, ...nextOptions, container: this.container };
    this.options = resolveOptions(this.rawOptions, this.isFullPage);

    this.canvas.style.zIndex = String(this.options.zIndex);

    const scrollModeChanged = previous.followScroll !== this.options.followScroll;
    const visualThemeChanged =
      previous.season !== this.options.season ||
      !areListsEqual(previous.customColors, this.options.customColors);

    if (scrollModeChanged) {
      this.resize();
      this.particles = [];
      this.syncParticleCount(false);
    } else if (visualThemeChanged) {
      this.reskinParticles();
    } else if (previous.speed !== this.options.speed) {
      for (const particle of this.particles) {
        particle.speed = resolveParticleSpeed(this.options.speed, particle.speedFactor);
      }
    }

    this.syncParticleCount(true);

    if (this.shouldStayStill()) {
      this.stop();
      this.draw();
    } else if (this.options.autoStart && !this.running) {
      this.start();
    }
  }

  /** Stops the animation, disconnects listeners, and removes the canvas. */
  destroy(): void {
    this.stop();
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleWindowResize);
    window.removeEventListener('scroll', this.handleWindowScroll);
    this.reducedMotionQuery?.removeEventListener('change', this.handleReducedMotionChange);
    this.canvas.remove();
  }

  private setupCanvas(): void {
    const style = this.canvas.style;
    style.pointerEvents = 'none';
    style.zIndex = String(this.options.zIndex);
    style.top = '0';
    style.left = '0';
    style.display = 'block';

    if (this.isFullPage) {
      style.position = 'fixed';
      style.width = '100vw';
      style.height = '100vh';
      document.body.appendChild(this.canvas);
    } else if (this.container) {
      style.position = 'absolute';
      style.width = '100%';
      style.height = '100%';
      this.container.appendChild(this.canvas);
    }

    this.canvas.setAttribute('aria-hidden', 'true');
  }

  private bindObservers(): void {
    if (this.isFullPage) {
      window.addEventListener('resize', this.handleWindowResize);
      window.addEventListener('scroll', this.handleWindowScroll, { passive: true });
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.handleDocumentResize());
        this.resizeObserver.observe(document.documentElement);
      }
    } else if (this.container && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    }

    if (typeof window.matchMedia === 'function') {
      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionChange);
    }
  }

  private handleWindowResize = (): void => {
    this.resize();
    this.syncParticleCount(false);
  };

  private handleDocumentResize = (): void => {
    if (!this.usesDocumentCoordinates()) {
      return;
    }
    const nextDocHeight = this.measureDocumentHeight();
    if (Math.abs(nextDocHeight - this.docHeight) > 8) {
      this.docHeight = nextDocHeight;
      this.syncParticleCount(false);
    }
  };

  private handleWindowScroll = (): void => {
    if (this.usesDocumentCoordinates() && !this.running) {
      this.draw();
    }
  };

  private handleReducedMotionChange = (): void => {
    if (this.shouldStayStill()) {
      this.stop();
      this.draw();
    } else if (this.options.autoStart) {
      this.start();
    }
  };

  private shouldStayStill(): boolean {
    return this.options.respectReducedMotion && Boolean(this.reducedMotionQuery?.matches);
  }

  private usesDocumentCoordinates(): boolean {
    return this.isFullPage && this.options.followScroll;
  }

  private measureDocumentHeight(): number {
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      window.innerHeight,
    );
  }

  private getSimulationHeight(): number {
    return this.usesDocumentCoordinates() ? Math.max(this.docHeight, 1) : Math.max(this.height, 1);
  }

  private getScrollOffset(): number {
    if (!this.usesDocumentCoordinates()) {
      return 0;
    }
    return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  private getTargetParticleCount(): number {
    const baseCount = this.options.count;
    if (!this.usesDocumentCoordinates() || this.height <= 0) {
      return baseCount;
    }
    const pages = Math.min(Math.max(this.docHeight / this.height, 1), MAX_SCROLL_PAGES);
    return Math.round(baseCount * pages);
  }

  private resize(): void {
    const nextWidth = this.isFullPage
      ? window.innerWidth
      : (this.container?.clientWidth ?? 0);
    const nextHeight = this.isFullPage
      ? window.innerHeight
      : (this.container?.clientHeight ?? 0);

    if (nextWidth <= 0 || nextHeight <= 0) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = nextWidth;
    this.height = nextHeight;

    if (this.isFullPage) {
      this.docHeight = this.measureDocumentHeight();
    }

    this.canvas.width = Math.round(nextWidth * dpr);
    this.canvas.height = Math.round(nextHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private syncParticleCount(spawnFromTop: boolean): void {
    const targetCount = this.getTargetParticleCount();

    if (this.particles.length > targetCount) {
      this.particles.length = targetCount;
      return;
    }

    const width = Math.max(this.width, 1);
    const simHeight = this.getSimulationHeight();

    while (this.particles.length < targetCount) {
      this.particles.push(createParticle(this.options, width, simHeight, spawnFromTop));
    }
  }

  private reskinParticles(): void {
    const width = Math.max(this.width, 1);
    const simHeight = this.getSimulationHeight();

    this.particles = this.particles.map((existing) => {
      const fresh = createParticle(this.options, width, simHeight, false);
      return {
        ...fresh,
        x: existing.x,
        y: existing.y,
        rotation: existing.rotation,
      };
    });
  }

  private tick = (timestamp: number): void => {
    if (!this.running) {
      return;
    }

    const elapsed = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(elapsed / BASE_FRAME_MS, 0), MAX_DELTA_FRAMES);
    const simHeight = this.getSimulationHeight();

    for (const particle of this.particles) {
      updateParticle(particle, this.options, this.width, simHeight, dt);
    }

    this.draw();
    this.rafId = requestAnimationFrame(this.tick);
  };

  private draw(): void {
    const ctx = this.ctx;
    const scrollOffset = this.getScrollOffset();
    ctx.clearRect(0, 0, this.width, this.height);

    for (const particle of this.particles) {
      const screenY = particle.y - scrollOffset;
      const cullMargin = particle.size * 1.5;

      if (screenY < -cullMargin || screenY > this.height + cullMargin) {
        continue;
      }

      ctx.save();
      ctx.translate(particle.x, screenY);
      ctx.rotate((particle.rotation * Math.PI) / 180);

      if (this.options.tumble) {
        const scaleX = 0.45 + Math.abs(Math.cos(particle.tilt)) * 0.55;
        ctx.scale(scaleX, 1);
      }

      ctx.globalAlpha = this.options.opacity * particle.alpha;
      drawShape(ctx, particle.shape, particle.size, particle.color);
      ctx.restore();
    }
  }
}
