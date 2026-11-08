/**
 * Nested particle hearts.
 *
 * One heart is a set of particles placed on the classic parametric curve
 *   x = 16 sin^3 t,  y = 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t
 * Layers of the same particle set are stacked at geometric scales (ratio Q).
 * Zooming by exactly one ratio makes layer k land precisely on layer k-1, so
 * advancing `phase` from 0 to 1 and wrapping gives a mathematically seamless loop.
 */
export type HeartsStatus = 'idle' | 'assembling' | 'running' | 'paused';

const Q = 0.42; // scale ratio between nested hearts
const LAYERS = 8; // k = -1 .. 6
const FIRST = -1;
const LAST = LAYERS + FIRST - 1;
const STAGGER = 0.7; // seconds between layers starting to assemble
const LAYER_TIME = 1.4;
export const ASSEMBLE_TOTAL = LAST * STAGGER + LAYER_TIME;

interface Particle {
  hx: number; hy: number; // normalised heart position
  sx: number; sy: number; // scattered start position
  delay: number; size: number; phase: number; hue: number;
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function heartPoint(t: number): [number, number] {
  return [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
}

/** Centre and scale so the heart's centroid is the origin and its largest extent is 1. */
function normaliser() {
  let cx = 0, cy = 0;
  const n = 720;
  for (let i = 0; i < n; i++) {
    const [x, y] = heartPoint((i / n) * Math.PI * 2);
    cx += x / n;
    cy += y / n;
  }
  let ext = 0;
  for (let i = 0; i < n; i++) {
    const [x, y] = heartPoint((i / n) * Math.PI * 2);
    ext = Math.max(ext, Math.abs(x - cx), Math.abs(y - cy));
  }
  return (t: number): [number, number] => {
    const [x, y] = heartPoint(t);
    return [(x - cx) / ext, (y - cy) / ext];
  };
}

function sprite(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(0.18, color);
  grad.addColorStop(0.5, color.replace('1)', '0.28)'));
  grad.addColorStop(1, color.replace('1)', '0)'));
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export class HeartsEngine {
  status: HeartsStatus = 'idle';
  speed = 1;
  glow = 1;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private asm = 0;
  private phase = 0;
  private time = 0;
  private parts: Particle[] = [];
  private sprites: HTMLCanvasElement[] = [];
  private ctx: CanvasRenderingContext2D;
  private needsClear = true;
  private resumeTo: HeartsStatus = 'running';
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.sprites = ['rgba(255,61,99,1)', 'rgba(255,150,172,1)', 'rgba(255,226,168,1)'].map(sprite);
  }

  resize(w: number, h: number, dpr: number) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const small = Math.min(w, h) < 520;
    this.build(small ? 130 : 240);
    this.needsClear = true;
  }

  private build(n: number) {
    const norm = normaliser();
    this.parts = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2 + Math.random() * 0.02;
      const [x, y] = norm(t);
      const inner = i % 5 === 0 ? 0.35 + Math.random() * 0.55 : [0.94, 1, 1.06][i % 3];
      const a = Math.random() * Math.PI * 2;
      const d = 0.9 + Math.random() * 1.6;
      return {
        hx: x * inner, hy: y * inner, sx: Math.cos(a) * d, sy: Math.sin(a) * d,
        delay: Math.random(), size: 0.6 + Math.random() * 1.2, phase: Math.random() * 6.28, hue: Math.random(),
      };
    });
  }

  start(skipAssembly = false) {
    this.asm = skipAssembly ? ASSEMBLE_TOTAL : 0;
    this.phase = 0;
    this.status = skipAssembly ? 'running' : 'assembling';
    this.needsClear = true;
  }
  pause() { if (this.status === 'assembling' || this.status === 'running') { this.resumeTo = this.status; this.status = 'paused'; } }
  resume() { if (this.status === 'paused') this.status = this.resumeTo; }
  restart(skipAssembly = false) { this.start(skipAssembly); }

  step(dt: number) {
    this.time += dt;
    if (this.status === 'assembling') {
      this.asm += dt;
      if (this.asm >= ASSEMBLE_TOTAL) {
        this.asm = ASSEMBLE_TOTAL;
        this.status = 'running';
      }
    } else if (this.status === 'running') {
      this.phase = (this.phase + dt * this.speed * 0.1) % 1;
    }
  }

  render() {
    const { ctx, w, h, dpr } = this;
    if (!w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = this.needsClear ? '#0b0507' : 'rgba(11,5,7,0.3)';
    ctx.fillRect(0, 0, w, h);
    this.needsClear = false;
    ctx.globalCompositeOperation = 'lighter';

    const cx = w / 2;
    const cy = h / 2 + Math.min(w, h) * 0.02;
    const R = Math.min(w, h) * 0.36;
    const idle = this.status === 'idle';
    const t = this.time;

    for (let k = FIRST; k <= LAST; k++) {
      const e = k - this.phase;
      const size = R * Math.pow(Q, e);
      const layerAsm = idle ? (k === 0 ? 0 : -1) : clamp((this.asm - Math.max(k, 0) * STAGGER) / LAYER_TIME);
      if (layerAsm < 0) continue;
      const outer = clamp((e + 1) / 0.8);
      const inner = clamp((LAST - e) / 1.2);
      const fade = outer * inner;
      if (fade <= 0.01) continue;
      const depth = clamp(e / 6);
      const pxBase = (0.35 + 2.0 * Math.pow(clamp(size / R, 0, 1.4), 0.9)) * this.glow;

      for (const p of this.parts) {
        const local = easeOut(clamp(layerAsm * 1.7 - p.delay * 0.7));
        const drift = idle ? Math.sin(t * 0.6 + p.phase) * 0.03 : 0;
        const x = cx + (p.sx + (p.hx - p.sx) * local + drift) * size;
        const y = cy + (p.sy + (p.hy - p.sy) * local + drift) * size;
        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
        const tw = 0.65 + 0.35 * Math.sin(t * 2.4 + p.phase * 3);
        const a = fade * tw * (0.25 + 0.75 * local) * Math.min(1, 0.55 * this.glow + 0.25) * (1 - depth * 0.35);
        ctx.globalAlpha = a;
        const bucket = Math.min(2, Math.floor(p.hue * 1.6 + depth * 1.4));
        const s = pxBase * (0.8 + p.size * 0.6) * 4.5;
        ctx.drawImage(this.sprites[bucket], x - s / 2, y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}
