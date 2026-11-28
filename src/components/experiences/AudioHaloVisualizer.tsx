import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Props {
  analyser: AnalyserNode | null;
  playing: boolean;
  accent: string;
}

const SIZE = 240;
const BARS = 36;

/**
 * Subtle radial botanical cadence ring driven by the live Web Audio AnalyserNode.
 * Runs only while actively playing and respects prefers-reduced-motion.
 */
export function AudioHaloVisualizer({ analyser, playing, accent }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bins = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const smoothed = new Float32Array(BARS);

    const drawFrame = (phase: number, activeEnergy: boolean) => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, SIZE, SIZE);

      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const baseR = 84;

      if (activeEnergy && analyser && bins) {
        analyser.getByteFrequencyData(bins);
      }

      // Soft outer halo ring
      let energySum = 0;
      for (let i = 0; i < BARS; i++) {
        let target = 0.08;
        if (activeEnergy) {
          if (bins && bins.length > 0) {
            const idx = Math.floor((i / BARS) * Math.min(bins.length, 24));
            target = Math.max(0.08, bins[idx] / 255);
          } else {
            // Gentle fallback shimmer if Web Audio analyser is unavailable
            target = 0.16 + 0.14 * Math.sin(phase * 2.2 + i * 0.45);
          }
        }
        smoothed[i] = smoothed[i] * 0.72 + target * 0.28;
        energySum += smoothed[i];
      }

      const avg = energySum / BARS;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 4 + avg * 6, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = activeEnergy ? 0.22 + avg * 0.28 : 0.14;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Delicate radial cadence ticks
      for (let i = 0; i < BARS; i++) {
        const angle = (i / BARS) * Math.PI * 2 - Math.PI / 2;
        const len = 3 + smoothed[i] * (activeEnergy ? 22 : 4);
        const r1 = baseR;
        const r2 = baseR + len;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = activeEnergy ? 0.24 + smoothed[i] * 0.55 : 0.14;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    };

    if (!playing || reduced) {
      drawFrame(0, false);
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      drawFrame((now - t0) / 1000, true);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [analyser, playing, accent, reduced]);

  return <canvas ref={canvasRef} className="sm-halo" width={SIZE} height={SIZE} aria-hidden="true" />;
}
