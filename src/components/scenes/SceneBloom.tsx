import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../../app/context';
import { soundscape } from '../../utils/audio';
import { bloomAudio } from '../../utils/bloomAudio';
import { useAnimationLoop } from '../../hooks/useAnimationLoop';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Rose } from '../Rose';
import { ArrowIcon } from '../Icons';

interface Spark { x: number; y: number; vx: number; vy: number; life: number; r: number; petal: boolean }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export default function SceneBloom({ onNext }: { onNext: () => void }) {
  const { t } = useApp();
  const reduced = useReducedMotion();
  const roseRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const sim = useRef({ val: 0, vel: 0, target: 0, holding: false, auto: false, chimed: false, band: 0, shown: -1 });
  const [band, setBand] = useState(0);
  const [done, setDone] = useState(false);

  // Size the spark canvas to its stage (and keep it sharp on high-DPI screens)
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = stage.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const emit = (n: number, burst: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const s = canvas.width / 360;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (burst ? 60 + Math.random() * 130 : 24 + Math.random() * 60) * s;
      sparks.current.push({
        x: cx + Math.cos(a) * 60 * s, y: cy + Math.sin(a) * 60 * s,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10 * s,
        life: 1, r: (1 + Math.random() * 2.2) * s, petal: burst && Math.random() < 0.4,
      });
    }
  };

  const loop = (dt: number) => {
    const s = sim.current;
    if (s.holding) s.target = Math.min(1, s.target + dt * 0.3);
    if (s.auto) {
      s.target = Math.min(1, s.target + dt * 0.33);
      if (s.target >= 1) s.auto = false;
    }
    if (reduced) {
      s.val = s.target;
      s.vel = 0;
    } else {
      // underdamped spring: the bloom overshoots a touch and settles, which reads as organic
      s.vel += ((s.target - s.val) * 55 - s.vel * 9.5) * dt;
      s.val += s.vel * dt;
    }
    s.val = clamp(s.val);

    const speed = Math.abs(s.vel);
    if (!reduced && speed > 0.04 && Math.random() < Math.min(1, speed * 6)) emit(1 + Math.round(speed * 3), false);

    const v = s.val;
    roseRef.current?.style.setProperty('--b', v.toFixed(4));
    ringRef.current?.setAttribute('stroke-dashoffset', String(1 - v));
    const pct = Math.round(v * 100);
    if (pct !== s.shown) {
      s.shown = pct;
      if (pctRef.current) pctRef.current.textContent = `${pct}%`;
      if (sliderRef.current && document.activeElement !== sliderRef.current) {
        sliderRef.current.value = String(pct);
        sliderRef.current.style.setProperty('--fill', `${pct}%`);
      }
    }
    const nextBand = v < 0.12 ? 0 : v < 0.6 ? 1 : v < 0.97 ? 2 : 3;
    if (nextBand !== s.band) {
      s.band = nextBand;
      setBand(nextBand);
    }
    if (v >= 0.985 && !s.chimed) {
      s.chimed = true;
      soundscape.playBloomChime();
      if (!reduced) emit(46, true);
      setDone(true);
    }

    // draw sparks
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = sparks.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt * 0.7;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 14 * dt * (canvas.width / 360);
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.petal ? '#c8223f' : '#dcc496';
        ctx.beginPath();
        if (p.petal) ctx.ellipse(p.x, p.y, p.r * 2.2, p.r * 1.3, p.x * 0.05, 0, Math.PI * 2);
        else ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  };

  useAnimationLoop(loop, true);

  // The first touch starts the song the rose opens inside, and every touch
  // answers with its own short sound. Nothing plays before she touches.
  const touch = () => {
    if (reduced) return;
    bloomAudio.start();
    bloomAudio.tap();
  };

  const hold = (on: boolean) => {
    sim.current.holding = on;
    if (on) {
      sim.current.auto = false;
      touch();
    }
  };

  // Leaving the chapter quiets the music it started.
  useEffect(() => () => bloomAudio.stop(), []);

  const onSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!reduced) bloomAudio.start();
    const v = Number(e.target.value) / 100;
    sim.current.target = v;
    sim.current.auto = false;
    if (v < 0.9) {
      sim.current.chimed = false;
    }
    e.target.style.setProperty('--fill', `${e.target.value}%`);
  };

  const status = [t.bloomS0, t.bloomS1, t.bloomS2, t.bloomS3][band];

  return (
    <section className="scene bloom" aria-labelledby="bloom-title">
      <header className="scene-head">
        <p className="eyebrow">{t.bloomEyebrow}</p>
        <h2 id="bloom-title" className="title">{t.bloomTitle}</h2>
      </header>

      <div ref={stageRef} className="bloom-stage">
        <canvas ref={canvasRef} className="sparks" aria-hidden="true" />
        <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="48" className="ring-track" />
          <circle ref={ringRef} cx="50" cy="50" r="48" className="ring-bar" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <button
          className="bloom-rose"
          aria-label={t.bloomHint}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            hold(true);
          }}
          onPointerUp={() => hold(false)}
          onPointerCancel={() => hold(false)}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              hold(true);
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') hold(false);
          }}
          onBlur={() => hold(false)}
        >
          <Rose ref={roseRef} bloom={0} />
        </button>
      </div>

      <div className="bloom-readout" role="status" aria-live="polite">
        <span className="status">{status}</span>
        <span ref={pctRef} className="pct" aria-hidden="true">0%</span>
      </div>

      <div className="bloom-ctrl">
        <label className="sr-only" htmlFor="bloom-range">{t.bloomSlider}</label>
        <input ref={sliderRef} id="bloom-range" type="range" min={0} max={100} step={1} defaultValue={0} onChange={onSlider} style={{ '--fill': '0%' } as CSSProperties} />
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            sim.current.auto = true;
            sim.current.holding = false;
            if (!reduced) bloomAudio.start();
          }}
        >
          {t.bloomAuto}
        </button>
      </div>

      {done ? (
        <button className="btn reveal" onClick={onNext}>
          {t.bloomNext}
          <ArrowIcon size={16} className="i-flip" />
        </button>
      ) : (
        <p className="foot muted">{t.bloomHint}</p>
      )}
    </section>
  );
}
