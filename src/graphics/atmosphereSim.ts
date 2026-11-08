import type { Mood } from '../types';

interface Petal { x: number; y: number; vx: number; vy: number; size: number; rot: number; vr: number; tilt: number; vt: number; color: string; alpha: number }
interface Mote { x: number; y: number; vx: number; vy: number; r: number; phase: number; speed: number; color: string }

const CFG: Record<Mood, { petals: number; motes: number; petalColors: string[]; moteColors: string[]; fall: number; rise: boolean }> = {
  velvet: { petals: 14, motes: 26, petalColors: ['#a41632', '#7a0f26', '#c8223f', '#5e1021'], moteColors: ['#dcc496', '#d62845'], fall: 1, rise: false },
  golden: { petals: 9, motes: 44, petalColors: ['#c9893a', '#a8652a', '#d8a45a', '#8a4f20'], moteColors: ['#f0d199', '#e8b866'], fall: 0.7, rise: true },
  midnight: { petals: 6, motes: 62, petalColors: ['#5e1021', '#3a0a16', '#7a1a2e'], moteColors: ['#f4e9df', '#b9a8c8'], fall: 0.55, rise: false },
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function makePetal(w: number, h: number, colors: string[], anywhere: boolean): Petal {
  return {
    x: rand(0, w), y: anywhere ? rand(-20, h) : rand(-60, -10), vx: rand(-10, 10), vy: rand(14, 34), size: rand(5, 11),
    rot: rand(0, 6.28), vr: rand(-0.8, 0.8), tilt: rand(0, 6.28), vt: rand(0.8, 2.2), color: pick(colors), alpha: rand(0.35, 0.7),
  };
}
function makeMote(w: number, h: number, colors: string[]): Mote {
  return { x: rand(0, w), y: rand(0, h), vx: rand(-3, 3), vy: rand(4, 14), r: rand(0.6, 1.8), phase: rand(0, 6.28), speed: rand(0.4, 1.4), color: pick(colors) };
}

/** Falling petals + drifting motes. Pure canvas logic, owned by the Atmosphere component. */
export class AtmosphereSim {
  mood: Mood = 'velvet';
  boost = 1;
  w = 0;
  h = 0;
  dpr = 1;
  private petals: Petal[] = [];
  private motes: Mote[] = [];
  private gust = 0;
  private pointerV = 0;
  private lastX = 0;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  resize(force = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // ignore small height changes (mobile URL bar) so particles do not reshuffle while scrolling
    if (!force && w === this.w && Math.abs(h - this.h) < 120) return;
    this.w = w;
    this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.25 : 1.75);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.populate();
  }

  populate() {
    const cfg = CFG[this.mood];
    const k = (this.w < 700 ? 0.55 : 1) * this.boost;
    this.petals = Array.from({ length: Math.round(cfg.petals * k) }, () => makePetal(this.w, this.h, cfg.petalColors, true));
    this.motes = Array.from({ length: Math.round(cfg.motes * k) }, () => makeMote(this.w, this.h, cfg.moteColors));
  }

  setMood(mood: Mood, boost: number) {
    this.mood = mood;
    this.boost = boost;
    this.populate();
  }

  pointer(x: number) {
    this.pointerV = Math.max(-1, Math.min(1, (x - this.lastX) / 40));
    this.lastX = x;
  }

  breeze() {
    this.gust = 1;
    const cfg = CFG[this.mood];
    for (let i = 0; i < (this.w < 700 ? 8 : 16); i++) this.petals.push(makePetal(this.w, this.h, cfg.petalColors, false));
    if (this.petals.length > 60) this.petals.splice(0, this.petals.length - 60);
  }

  draw(dt: number, time: number) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const cfg = CFG[this.mood];
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    this.gust *= Math.pow(0.35, dt);
    this.pointerV *= Math.pow(0.1, dt);
    const wind = Math.sin(time * 0.2) * 12 + this.pointerV * 60 + this.gust * 140;

    for (const m of this.motes) {
      m.x += (m.vx + wind * 0.1) * dt;
      m.y += m.vy * dt * (cfg.rise ? -1 : 0.4);
      if (m.y < -10) m.y = this.h + 10;
      if (m.y > this.h + 10) m.y = -10;
      if (m.x < -10) m.x = this.w + 10;
      if (m.x > this.w + 10) m.x = -10;
      ctx.globalAlpha = (0.25 + 0.75 * Math.abs(Math.sin(time * m.speed + m.phase))) * 0.7;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.vx += (wind - p.vx) * dt * 0.6;
      p.x += p.vx * dt + Math.sin(time + p.y * 0.01) * 12 * dt;
      p.y += p.vy * dt * cfg.fall;
      p.rot += p.vr * dt;
      p.tilt += p.vt * dt;
      if (p.y > this.h + 30 || p.x < -60 || p.x > this.w + 60) {
        if (this.petals.length > cfg.petals * 1.6) this.petals.splice(i, 1);
        else this.petals[i] = makePetal(this.w, this.h, cfg.petalColors, false);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(p.tilt))));
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.8, s * 0.7, 0, s);
      ctx.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.9, -s * 0.6, 0, -s);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
