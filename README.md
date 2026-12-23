# seasonal-fall

Lightweight Canvas 2D library for seasonal falling animations with **zero runtime dependencies**, first-class TypeScript support, and an optional React component (`>= 18`, including React 19).

- **4 Built-in Seasons:** Spring, Summer, Autumn, and Winter
- **Scroll Continuity:** Particles live in document coordinates so scrolling follows the same leaf or snowflake across the page
- **Simple API:** Choose a `season`, set `count`, and tune `speed` on a `0–10` scale
- **Accessible & SSR-Safe:** Honors `prefers-reduced-motion`, HiDPI-ready, `pointer-events: none`, and initializes only in the browser

---

## Seasons

| Season | Visuals | Default `count` | Default `speed` |
| --- | --- | --- | --- |
| `'spring'` | Green tree leaves & yellow/blue blossoms | `35` | `1.8` |
| `'summer'` | Mini green palm fronds | `28` | `1.6` |
| `'autumn'` | Yellow/orange Canadian maple leaves | `30` | `2` |
| `'winter'` | Ice-blue crystal snowflakes | `45` | `1.2` |

---

## Installation

```bash
npm install seasonal-fall
```

```bash
yarn add seasonal-fall
```

```bash
pnpm add seasonal-fall
```

---

## Configuration Overview

All available options explained in one place (used across the examples below):

```jsx
<SeasonalFall
  season="autumn"                          // Active season: 'spring' | 'summer' | 'autumn' | 'winter'
  count={35}                               // Number of particles rendered per viewport
  speed={1.5}                              // Fall speed on a 0–10 scale (decimals allowed, e.g. 0.5, 2.1, 5.5)
  colors={['#facc15', '#f97316']}          // Custom CSS colors (overrides the season's default palette)
  size={[18, 34]}                          // Particle size or [min, max] range in pixels
  opacity={0.95}                           // Global canvas opacity (0 = transparent, 1 = solid)
  followScroll={true}                      // true = particles span full page height while scrolling; false = fixed to screen
  zIndex={9999}                            // Layer depth (default 9999 = above page, clicks pass through; 0 = behind content, content needs position: relative; z-index: 1)
  respectReducedMotion={true}              // Accessibility: true = pauses when OS "Reduce motion" is enabled (Windows/macOS/iOS/Android); false = always animates
  autoStart={true}                         // true = starts falling on mount/load; false = stays paused until fall.start() is called
  fullScreen={true}                        // true (default) = covers the entire viewport (position: fixed); false = fills parent container
/>
```

---

## Quick Start

### React — Full Page (Default)

`fullScreen={true}`, `followScroll={true}`, and `zIndex={9999}` are enabled by default:

```jsx
import { SeasonalFall } from 'seasonal-fall/react';

export default function App() {
  return (
    <>
      <SeasonalFall
        season="autumn"
        count={35}
        speed={1.5}
      />

      <main>
        <h1>My Website</h1>
      </main>
    </>
  );
}
```

### React — Single Section

The parent container must define `position: relative` and `overflow: hidden`. Keep your foreground content above the canvas with `position: relative; z-index: 1`.

```jsx
import { SeasonalFall } from 'seasonal-fall/react';

export function Hero() {
  return (
    <section style={{ position: 'relative', overflow: 'hidden' }}>
      <SeasonalFall
        season="winter"
        count={40}
        speed={1.2}
        colors={['#a3c4dc', '#bfdbfe']}
        size={[14, 26]}
        opacity={0.92}
        followScroll={false}
        zIndex={0}
        respectReducedMotion={true}
        autoStart={true}
        fullScreen={false}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <h1>Hero Section</h1>
      </div>
    </section>
  );
}
```

### Next.js (App Router)

Create a Client Component wrapper and render it inside your layout or page:

```tsx
'use client';

import { SeasonalFall } from 'seasonal-fall/react';

export function SeasonEffect() {
  return (
    <SeasonalFall
      season="spring"
      count={35}
      speed={1.8}
      colors={['#22c55e', '#facc15', '#38bdf8']}
      size={[15, 27]}
      opacity={0.94}
      followScroll={true}
      zIndex={9999}
      respectReducedMotion={true}
      autoStart={true}
      fullScreen={true}
    />
  );
}
```

```tsx
import { SeasonEffect } from '@/components/SeasonEffect';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SeasonEffect />
        {children}
      </body>
    </html>
  );
}
```

### HTML / Vanilla JavaScript

```html
<!doctype html>
<html lang="en">
  <body>
    <main>
      <h1>My Website</h1>
    </main>

    <script type="module">
      import { SeasonalFall } from './node_modules/seasonal-fall/dist/index.js';

      new SeasonalFall({
        season: 'summer',
        count: 28,
        speed: 1.6,
        colors: ['#22c55e', '#4ade80'],
        size: [20, 34],
        opacity: 0.92,
        followScroll: true,
        zIndex: 9999,
        respectReducedMotion: true,
        autoStart: true,
      });
    </script>
  </body>
</html>
```

> **Note:** ES modules require serving the HTML over HTTP (for example, Live Server or `npx serve .`) instead of opening it via `file://`.

### Container Mode & Lifecycle Controls (JS / TS)

```ts
import { SeasonalFall } from 'seasonal-fall';

const hero = document.querySelector<HTMLElement>('.hero');

const fall = new SeasonalFall({
  container: hero ?? undefined,
  season: 'winter',
  count: 45,
  speed: 1.2,
  colors: ['#a3c4dc', '#bfdbfe'],
  size: [14, 26],
  opacity: 0.92,
  followScroll: false,
  zIndex: 0,
  respectReducedMotion: true,
  autoStart: true,
});

fall.update({ season: 'autumn', count: 50, speed: 2.1 });
fall.stop();
fall.start();
fall.destroy();
```

---

## API Reference

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `season` | `'spring' \| 'summer' \| 'autumn' \| 'winter'` | `'autumn'` | Active season preset |
| `count` | `number` | Preset | Number of particles per viewport |
| `speed` | `number` (`0`–`10`) | Preset | Fall speed (decimals supported, e.g. `0.5`, `1`, `2.1`, `5.5`) |
| `colors` | `string[]` | Preset | Optional CSS color list overriding the preset palette |
| `size` | `number \| [number, number]` | Preset | Particle size in CSS pixels |
| `opacity` | `number` (`0`–`1`) | Preset | Global canvas opacity |
| `followScroll` | `boolean` | `true` | In full-page mode, maps particles to document height so scrolling follows them |
| `zIndex` | `number` | `9999` | Canvas `z-index` (defaults to `9999`, above page content with clicks passing through) |
| `respectReducedMotion` | `boolean` | `true` | Pauses animation when the OS requests reduced motion |
| `autoStart` | `boolean` | `true` | Starts animating automatically on mount |
| `container` | `HTMLElement` | `document.body` | *(Vanilla JS)* Target element to contain the canvas |
| `fullScreen` | `boolean` | `true` | *(React)* Renders across the full viewport by default; set to `false` for container mode |
| `className` | `string` | — | *(React)* Wrapper class name (container mode only) |
| `style` | `CSSProperties` | — | *(React)* Wrapper inline styles (container mode only) |

### Speed Scale

`speed` accepts any number between `0` and `10` (values outside this range are clamped automatically):

| Value | Feel |
| --- | --- |
| `0.5` | Very slow / ambient drift |
| `1` | Slow |
| `2` | Moderate |
| `4.3` – `5.5` | Fast |
| `10` | Maximum |

Each particle applies a subtle internal variance so items fall organically rather than in uniform rows.

---

## License

[MIT](./LICENSE)
