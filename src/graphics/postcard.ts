import type { RoseTint } from '../types';
import { drawLeaf, drawRose } from './roseCanvas';

export type Arrangement = 'round' | 'cascade' | 'fan';
export type Tone = 'crimson' | 'burgundy' | 'mixed';
export type Paper = 'night' | 'velvet' | 'ivory';
export type Ribbon = 'gold' | 'ivory' | 'crimson';

export interface PostcardConfig {
  arrangement: Arrangement;
  count: number;
  tone: Tone;
  leaves: boolean;
  dust: boolean;
  ribbon: Ribbon;
  paper: Paper;
  message: string;
  from: string;
  heading?: string;
  brand: string;
}

export const POSTCARD_W = 1080;
export const POSTCARD_H = 1350;

const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Bloom { x: number; y: number; size: number; tint: RoseTint; rot: number; open: number }

function tints(tone: Tone, i: number): RoseTint {
  if (tone === 'crimson') return i % 3 === 2 ? 'rose' : 'crimson';
  if (tone === 'burgundy') return i % 3 === 1 ? 'crimson' : 'burgundy';
  return (['crimson', 'rose', 'burgundy', 'crimson', 'gold', 'rose', 'burgundy', 'ivory', 'crimson'] as RoseTint[])[i % 9];
}

function layout(cfg: PostcardConfig): { blooms: Bloom[]; fulcrum: [number, number] } {
  const r = rng(7 + cfg.count * 13 + cfg.arrangement.length);
  const n = cfg.count;
  const blooms: Bloom[] = [];
  let fulcrum: [number, number] = [540, 850];
  const add = (x: number, y: number, size: number) =>
    blooms.push({ x, y, size, tint: tints(cfg.tone, blooms.length), rot: r() * Math.PI * 2, open: 0.78 + r() * 0.22 });

  if (cfg.arrangement === 'round') {
    const cx = 540, cy = 590;
    add(cx, cy, 340);
    const ring1 = Math.min(n - 1, 6);
    for (let i = 0; i < ring1; i++) {
      const a = -Math.PI / 2 + (i / ring1) * Math.PI * 2 + 0.3;
      add(cx + Math.cos(a) * 215, cy + Math.sin(a) * 205, 290);
    }
    const ring2 = n - 1 - ring1;
    for (let i = 0; i < ring2; i++) {
      const a = Math.PI / 2 + (i / Math.max(1, ring2)) * Math.PI * 2 + 0.6;
      add(cx + Math.cos(a) * 380, cy + Math.sin(a) * 340, 240);
    }
  } else if (cfg.arrangement === 'cascade') {
    fulcrum = [720, 900];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      add(330 + 400 * t + Math.sin(t * 5) * 18, 300 + 520 * t + Math.cos(t * 4) * 26, 350 - 120 * t);
    }
  } else {
    fulcrum = [540, 900];
    const back = Math.ceil(n * 0.6);
    for (let i = 0; i < n; i++) {
      const isBack = i < back;
      const count = isBack ? back : n - back;
      const idx = isBack ? i : i - back;
      const a = ((count === 1 ? 0.5 : idx / (count - 1)) - 0.5) * (isBack ? 2.2 : 1.5);
      const rad = isBack ? 520 : 330;
      add(fulcrum[0] + Math.sin(a) * rad, fulcrum[1] - Math.cos(a) * rad, isBack ? 290 : 260);
    }
  }
  blooms.sort((a, b) => a.y - b.y);
  return { blooms, fulcrum };
}

const PAPER: Record<Paper, { a: string; b: string; ink: string; accent: string }> = {
  night: { a: '#2b0f18', b: '#0b0507', ink: '#f4e9df', accent: '#dcc496' },
  velvet: { a: '#6a1428', b: '#1e0510', ink: '#f4e9df', accent: '#e6cfa0' },
  ivory: { a: '#f9f0e6', b: '#e2cdba', ink: '#2a0711', accent: '#8a6a38' },
};

const RIBBON: Record<Ribbon, [string, string]> = { gold: ['#e7cf9d', '#a98649'], ivory: ['#fff6ea', '#cdb8a4'], crimson: ['#e23a57', '#8a1128'] };

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function loadPostcardFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load('italic 500 40px "Cormorant Garamond"', 'Sama'),
    document.fonts.load('500 40px Jost', 'THE RED ROOM'),
    document.fonts.load('700 40px "Aref Ruqaa"', 'سما الغرفة'),
    document.fonts.load('600 40px "Cairo Variable"', 'سما'),
  ]).catch(() => undefined);
}

export function drawPostcard(ctx: CanvasRenderingContext2D, cfg: PostcardConfig, width: number): void {
  const k = width / POSTCARD_W;
  const P = PAPER[cfg.paper];
  ctx.save();
  ctx.scale(k, k);

  // paper
  const bg = ctx.createRadialGradient(540, 560, 80, 540, 640, 980);
  bg.addColorStop(0, P.a);
  bg.addColorStop(1, P.b);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, POSTCARD_W, POSTCARD_H);

  // frame: a hairline arch window around the bouquet and a thin outer border
  ctx.strokeStyle = P.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, POSTCARD_W - 80, POSTCARD_H - 80);
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.moveTo(150, 960);
  ctx.lineTo(150, 420);
  ctx.arc(540, 420, 390, Math.PI, 0);
  ctx.lineTo(930, 960);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // brand + heading
  ctx.fillStyle = P.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const brandAr = isArabic(cfg.brand);
  ctx.direction = brandAr ? 'rtl' : 'ltr';
  ctx.font = brandAr ? '700 44px "Aref Ruqaa", serif' : '500 24px Jost, sans-serif';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = brandAr ? '0px' : '9px';
  ctx.fillText(cfg.brand, 540, 108);
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';

  if (cfg.heading) {
    const ar = isArabic(cfg.heading);
    ctx.fillStyle = P.ink;
    ctx.direction = ar ? 'rtl' : 'ltr';
    ctx.font = ar ? '700 120px "Aref Ruqaa", serif' : 'italic 500 120px "Cormorant Garamond", serif';
    ctx.fillText(cfg.heading, 540, 250);
  }

  const { blooms, fulcrum } = layout(cfg);
  const r = rng(99 + cfg.count);

  // dust (behind)
  const dust = (n: number) => {
    for (let i = 0; i < n; i++) {
      const x = 110 + r() * 860;
      const y = 260 + r() * 760;
      const rad = 2 + r() * 5;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 4);
      g.addColorStop(0, cfg.paper === 'ivory' ? 'rgba(168,130,64,0.8)' : 'rgba(240,212,150,0.9)');
      g.addColorStop(1, 'rgba(240,212,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  if (cfg.dust) dust(34);

  // stems
  ctx.lineCap = 'round';
  for (const b of blooms) {
    ctx.strokeStyle = '#173a1f';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + 30);
    ctx.quadraticCurveTo((b.x + fulcrum[0]) / 2, (b.y + fulcrum[1]) / 2 + 40, fulcrum[0] + (b.x - fulcrum[0]) * 0.08, fulcrum[1] + 130);
    ctx.stroke();
  }

  // leaves
  if (cfg.leaves) {
    const count = 6 + cfg.count;
    for (let i = 0; i < count; i++) {
      const b = blooms[i % blooms.length];
      const dir = Math.atan2(b.y - fulcrum[1], b.x - fulcrum[0]) + (r() - 0.5) * 1.3 + Math.PI / 2;
      drawLeaf(ctx, b.x - Math.sin(dir) * b.size * 0.2, b.y + Math.cos(dir) * b.size * 0.2, b.size * (0.5 + r() * 0.25), dir);
    }
  }

  for (const b of blooms) drawRose(ctx, b.x, b.y, b.size, b.tint, b.open, b.rot, false);

  if (cfg.dust) dust(18);

  // ribbon: band over the stems and a bow
  const [r1, r2] = RIBBON[cfg.ribbon];
  const fx = fulcrum[0];
  const fy = fulcrum[1] + 110;
  const g = ctx.createLinearGradient(fx - 120, fy, fx + 120, fy + 40);
  g.addColorStop(0, r1);
  g.addColorStop(1, r2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(fx - 110, fy - 22, 220, 54, 14);
  ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fx, fy + 6);
    ctx.bezierCurveTo(fx + s * 70, fy - 80, fx + s * 150, fy - 40, fx + s * 110, fy + 20);
    ctx.bezierCurveTo(fx + s * 90, fy + 40, fx + s * 40, fy + 24, fx, fy + 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx, fy + 14);
    ctx.bezierCurveTo(fx + s * 30, fy + 70, fx + s * 60, fy + 112, fx + s * 88, fy + 142);
    ctx.lineTo(fx + s * 50, fy + 128);
    ctx.lineTo(fx + s * 22, fy + 142);
    ctx.bezierCurveTo(fx + s * 14, fy + 90, fx + s * 4, fy + 52, fx, fy + 14);
    ctx.fill();
  }
  ctx.fillStyle = r2;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 6, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // message
  const msg = cfg.message.trim();
  if (msg) {
    const ar = isArabic(msg);
    ctx.fillStyle = P.ink;
    ctx.direction = ar ? 'rtl' : 'ltr';
    let size = ar ? 62 : 70;
    let lines: string[] = [];
    for (; size >= 34; size -= 4) {
      ctx.font = ar ? `700 ${size}px "Aref Ruqaa", serif` : `italic 500 ${size}px "Cormorant Garamond", serif`;
      lines = wrap(ctx, msg, 820);
      if (lines.length <= 3) break;
    }
    const lh = size * (ar ? 1.5 : 1.2);
    const top = 1195 - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => ctx.fillText(l, 540, top + i * lh));
  }
  const from = cfg.from.trim();
  if (from) {
    const ar = isArabic(from);
    ctx.fillStyle = P.accent;
    ctx.direction = ar ? 'rtl' : 'ltr';
    ctx.font = ar ? '600 34px "Cairo Variable", sans-serif' : '500 26px Jost, sans-serif';
    ctx.fillText(ar ? `— ${from}` : `— ${from.toUpperCase()}`, 540, 1272);
  }
  ctx.restore();
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, 'image/png');
}
