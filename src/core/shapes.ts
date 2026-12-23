import type { SeasonShape } from './types';

type ShapeDrawer = (ctx: CanvasRenderingContext2D, radius: number, color: string) => void;

function drawLeaf(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.72, -r * 0.45, r * 0.78, r * 0.35, 0, r * 0.76);
  ctx.bezierCurveTo(-r * 0.78, r * 0.35, -r * 0.72, -r * 0.45, 0, -r);
  ctx.closePath();
  ctx.fill();

  // Subtle central vein and stem
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = Math.max(0.8, r * 0.065);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.68);
  ctx.lineTo(0, -r * 0.72);
  ctx.moveTo(0, r * 0.22);
  ctx.lineTo(r * 0.28, -r * 0.04);
  ctx.moveTo(0, r * 0.22);
  ctx.lineTo(-r * 0.28, -r * 0.04);
  ctx.moveTo(0, -r * 0.16);
  ctx.lineTo(r * 0.22, -r * 0.38);
  ctx.moveTo(0, -r * 0.16);
  ctx.lineTo(-r * 0.22, -r * 0.38);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, r * 0.09);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.72);
  ctx.lineTo(0, r * 0.98);
  ctx.stroke();
}

function drawBlossom(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const petalCount = 5;
  ctx.fillStyle = color;

  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petalCount);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.45, r * 0.32, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(255, 248, 220, 0.95)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPalm(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, r * 0.11);
  ctx.lineCap = 'round';

  // Central stem (rachis)
  ctx.beginPath();
  ctx.moveTo(0, r * 0.95);
  ctx.lineTo(0, -r * 0.55);
  ctx.stroke();

  // Terminal leaflet
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.42);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.72, 0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.72, 0, -r * 0.42);
  ctx.closePath();
  ctx.fill();

  // Symmetrical arched palm leaflets
  const leafletPairs = [
    { y: 0.42, span: 0.62, lift: 0.24, width: 0.11 },
    { y: 0.2, span: 0.84, lift: 0.28, width: 0.12 },
    { y: -0.02, span: 0.88, lift: 0.32, width: 0.12 },
    { y: -0.24, span: 0.74, lift: 0.34, width: 0.11 },
    { y: -0.44, span: 0.48, lift: 0.32, width: 0.09 },
  ];

  for (const pair of leafletPairs) {
    for (const side of [-1, 1] as const) {
      const baseY = r * pair.y;
      const tipX = side * r * pair.span;
      const tipY = baseY - r * pair.lift;
      const ctrlX = side * r * pair.span * 0.52;
      const ctrlY = baseY - r * (pair.lift * 0.88);
      const thickness = r * pair.width;

      ctx.beginPath();
      ctx.moveTo(0, baseY);
      ctx.quadraticCurveTo(ctrlX, ctrlY - thickness, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX, ctrlY + thickness * 0.65, 0, baseY - thickness * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Canadian flag–inspired 11-point maple leaf silhouette. */
function drawMaple(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const rightSide: readonly (readonly [number, number])[] = [
    [0, -1],
    [0.19, -0.62],
    [0.42, -0.71],
    [0.34, -0.24],
    [0.72, -0.42],
    [0.64, -0.18],
    [0.98, -0.04],
    [0.78, 0.14],
    [0.82, 0.32],
    [0.46, 0.28],
    [0.52, 0.44],
    [0.1, 0.4],
    [0.06, 0.95],
  ];

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);

  for (const [x, y] of rightSide) {
    ctx.lineTo(x * r, y * r);
  }

  for (let i = rightSide.length - 1; i >= 0; i--) {
    const point = rightSide[i];
    if (point) {
      ctx.lineTo(-point[0] * r, point[1] * r);
    }
  }

  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.1, r * 0.12);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);

    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.26, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.26, -r * 0.78);

    ctx.moveTo(0, -r * 0.3);
    ctx.lineTo(-r * 0.18, -r * 0.46);
    ctx.moveTo(0, -r * 0.3);
    ctx.lineTo(r * 0.18, -r * 0.46);
    ctx.stroke();

    ctx.restore();
  }
}

const SHAPE_DRAWERS: Record<SeasonShape, ShapeDrawer> = {
  leaf: drawLeaf,
  blossom: drawBlossom,
  palm: drawPalm,
  maple: drawMaple,
  snowflake: drawSnowflake,
};

/** Draws a season shape centered at `(0, 0)` on the provided context. */
export function drawShape(
  ctx: CanvasRenderingContext2D,
  shape: SeasonShape,
  size: number,
  color: string,
): void {
  SHAPE_DRAWERS[shape](ctx, size / 2, color);
}
