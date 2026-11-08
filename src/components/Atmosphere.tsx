import { useEffect, useRef } from 'react';
import type { Mood } from '../types';
import { onBreeze } from '../app/bus';
import { AtmosphereSim } from '../graphics/atmosphereSim';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AtmosphereProps {
  mood: Mood;
  /** true while an opaque overlay covers the scene: nothing is visible, so nothing should animate */
  paused: boolean;
  /** multiplies particle density (the finale turns it up) */
  boost?: number;
}

export function Atmosphere({ mood, paused, boost = 1 }: AtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sim = useRef<AtmosphereSim | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = new AtmosphereSim(canvas);
    sim.current = s;
    s.resize(true);
    const onResize = () => s.resize();
    window.addEventListener('resize', onResize);

    const fine = window.matchMedia('(pointer: fine)').matches;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      s.pointer(e.clientX);
      if (!fine || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const off = onBreeze(() => s.breeze());
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      off();
      sim.current = null;
    };
  }, []);

  useEffect(() => {
    sim.current?.setMood(mood, boost);
    if (reduced) sim.current?.draw(0, 0);
  }, [mood, boost, reduced]);

  useAnimationLoop((dt, time) => sim.current?.draw(dt, time), !paused && !reduced);

  return (
    <>
      <div className="spot" aria-hidden="true" />
      <canvas ref={canvasRef} className="atmos" aria-hidden="true" />
    </>
  );
}
