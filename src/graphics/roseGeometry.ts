import type { RoseTint } from '../types';

/**
 * Procedural rose seen from above. Petals are laid out in rings
 * (outer ring opens first, the heart opens last) and every petal is a
 * single path, so the same data drives both the SVG component and the
 * Canvas postcard renderer.
 */
export interface PetalSpec {
  ring: number;
  /** base angle in degrees */
  a: number;
  len: number;
  wid: number;
  /** how far the petal slides outward when fully open */
  d: number;
  /** scale when the rose is a closed bud */
  s0: number;
  /** extra rotation (deg) gained while blooming */
  ra: number;
  /** bloom progress at which this petal starts to move (0..1) */
  delay: number;
  path: string;
}

interface RingSpec {
  n: number;
  len: number;
  wid: number;
  d: number;
  off: number;
  s0: number;
  ra: number;
  delay: number;
}

const RINGS: RingSpec[] = [
  { n: 5, len: 96, wid: 62, d: 30, off: 0, s0: 0.58, ra: 16, delay: 0 },
  { n: 5, len: 80, wid: 55, d: 22, off: 36, s0: 0.64, ra: -12, delay: 0.1 },
  { n: 4, len: 64, wid: 46, d: 14, off: 18, s0: 0.72, ra: 9, delay: 0.2 },
  { n: 3, len: 48, wid: 36, d: 8, off: 48, s0: 0.82, ra: -7, delay: 0.3 },
  { n: 3, len: 32, wid: 26, d: 3, off: 12, s0: 0.92, ra: 5, delay: 0.4 },
  { n: 3, len: 20, wid: 16, d: 0, off: 70, s0: 1, ra: 3, delay: 0.5 },
];

export function petalPath(len: number, wid: number): string {
  const w = wid;
  const l = len;
  return (
    `M0 0 C${-w * 0.5} ${-l * 0.12} ${-w * 1.08} ${-l * 0.55} ${-w * 0.62} ${-l * 0.88} ` +
    `C${-w * 0.32} ${-l * 1.03} ${w * 0.32} ${-l * 1.03} ${w * 0.62} ${-l * 0.88} ` +
    `C${w * 1.08} ${-l * 0.55} ${w * 0.5} ${-l * 0.12} 0 0 Z`
  );
}

export const PETALS: PetalSpec[] = RINGS.flatMap((r, ring) =>
  Array.from({ length: r.n }, (_, i) => ({
    ring,
    a: r.off + (360 / r.n) * i + ((i * 7 + ring * 3) % 5) - 2,
    len: r.len,
    wid: r.wid,
    d: r.d,
    s0: r.s0,
    ra: r.ra,
    delay: r.delay,
    path: petalPath(r.len, r.wid),
  })),
);

export const SEPAL_PATH = 'M0 0 C-14 -30 -13 -78 0 -140 C13 -78 14 -30 0 0 Z';
export const SEPAL_ANGLES = [18, 90, 162, 234, 306];

interface Palette {
  base: string;
  mid: string;
  tip: string;
}

export const PALETTES: Record<RoseTint, Palette> = {
  crimson: { base: '#2b050d', mid: '#8a1128', tip: '#d4304c' },
  burgundy: { base: '#1d0309', mid: '#5e1021', tip: '#a3283f' },
  rose: { base: '#3a0713', mid: '#b11f3c', tip: '#ff6b85' },
  gold: { base: '#3d2a12', mid: '#a88347', tip: '#efd59b' },
  ivory: { base: '#4a3a30', mid: '#cdb8a4', tip: '#fff3e6' },
};

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
}

/** Gradient stops for a ring: inner rings sit deeper in shadow. */
export function ringStops(tint: RoseTint, ring: number): [string, string, string] {
  const p = PALETTES[tint];
  const shade = Math.min(0.55, ring * 0.1);
  const dark = '#0d0306';
  return [mix(p.base, dark, shade), mix(p.mid, dark, shade), mix(p.tip, dark, shade * 0.8)];
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Bloom progress of a single petal given the whole rose's progress. */
export function petalProgress(bloom: number, delay: number): number {
  return clamp01((bloom - delay) / (1 - delay));
}
