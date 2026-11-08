import type { RoseTint } from '../types';
import { PETALS, SEPAL_ANGLES, SEPAL_PATH, ringStops, petalProgress } from './roseGeometry';

const pathCache = new Map<string, Path2D>();
function path(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
}

/** Draws the same rose as the SVG component onto a 2D canvas. `size` is the full 300-unit viewBox. */
export function drawRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  tint: RoseTint,
  bloom = 1,
  rotation = 0,
  withSepals = true,
): void {
  const k = size / 300;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.rotate(rotation);

  if (withSepals) {
    const sepalScale = 0.62 + bloom * 0.38;
    for (const deg of SEPAL_ANGLES) {
      ctx.save();
      ctx.rotate((deg * Math.PI) / 180);
      ctx.scale(sepalScale, sepalScale);
      const g = ctx.createLinearGradient(0, 0, 0, -140);
      g.addColorStop(0, '#102416');
      g.addColorStop(1, '#2d5a36');
      ctx.fillStyle = g;
      ctx.fill(path(SEPAL_PATH));
      ctx.restore();
    }
  }

  // soft contact shadow
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(0, 4, 78 + bloom * 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (const p of PETALS) {
    const bi = petalProgress(bloom, p.delay);
    ctx.save();
    ctx.rotate(((p.a + bi * p.ra) * Math.PI) / 180);
    ctx.translate(0, -p.d * bi);
    const s = p.s0 + bi * (1 - p.s0);
    ctx.scale(s, s);
    const [c0, c1, c2] = ringStops(tint, p.ring);
    const g = ctx.createLinearGradient(0, 0, 0, -p.len);
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    const pp = path(p.path);
    ctx.fill(pp);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,205,215,0.16)';
    ctx.stroke(pp);
    ctx.restore();
  }
  ctx.restore();
}

/** A pointed leaf, used for bouquet greenery. */
export function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, length: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const w = length * 0.28;
  const g = ctx.createLinearGradient(0, 0, 0, -length);
  g.addColorStop(0, '#0f2214');
  g.addColorStop(1, '#3a6a42');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-w, -length * 0.3, -w * 0.9, -length * 0.75, 0, -length);
  ctx.bezierCurveTo(w * 0.9, -length * 0.75, w, -length * 0.3, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,230,190,0.22)';
  ctx.lineWidth = Math.max(1, length * 0.012);
  ctx.beginPath();
  ctx.moveTo(0, -length * 0.05);
  ctx.lineTo(0, -length * 0.9);
  ctx.stroke();
  ctx.restore();
}
