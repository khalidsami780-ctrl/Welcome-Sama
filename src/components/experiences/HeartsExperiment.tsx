import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../../app/context';
import { HeartsEngine } from '../../graphics/heartsEngine';
import type { HeartsStatus } from '../../graphics/heartsEngine';
import { useAnimationLoop } from '../../hooks/useAnimationLoop';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Overlay } from '../Overlay';
import { CloseIcon, PauseIcon, PlayIcon, RestartIcon } from '../Icons';

export default function HeartsExperiment({ onClose }: { onClose: () => void }) {
  const { t } = useApp();
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<HeartsEngine | null>(null);
  const [status, setStatus] = useState<HeartsStatus>('idle');
  const [speed, setSpeed] = useState(reduced ? 0.4 : 1);
  const [glow, setGlow] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const eng = new HeartsEngine(canvas);
    engine.current = eng;
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, r.width < 520 ? 1.5 : 2);
      eng.resize(Math.max(1, r.width), Math.max(1, r.height), dpr);
      eng.render();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (engine.current) engine.current.speed = speed;
  }, [speed]);
  useEffect(() => {
    if (engine.current) engine.current.glow = glow;
  }, [glow]);

  // The loop only runs while something is moving; a paused experiment costs nothing.
  useAnimationLoop((dt) => {
    const e = engine.current;
    if (!e) return;
    e.step(dt);
    e.render();
    if (e.status !== status) setStatus(e.status);
  }, status !== 'paused');

  const primary = () => {
    const e = engine.current;
    if (!e) return;
    if (e.status === 'idle') e.start(reduced);
    else if (e.status === 'paused') e.resume();
    else e.pause();
    setStatus(e.status);
  };
  const restart = () => {
    const e = engine.current;
    if (!e) return;
    e.restart(reduced);
    setStatus(e.status);
  };

  const label = status === 'idle' ? t.heStart : status === 'paused' ? t.heResume : t.hePause;
  const stateText = { idle: t.heIdle, assembling: t.heForm, running: t.heRun, paused: t.hePaused }[status];

  return (
    <Overlay variant="screen" label={t.heTitle} onClose={onClose} className="hearts-overlay">
      <div className="hearts">
        <header className="xhdr">
          <div>
            <h2 className="xtitle">{t.heTitle}</h2>
            <p className="xintro muted">{t.heSub}</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t.close}><CloseIcon size={20} /></button>
        </header>

        <div ref={wrapRef} className="hearts-stage">
          <canvas ref={canvasRef} role="img" aria-label={t.heCanvas} />
          {status === 'idle' && (
            <button className="hearts-start btn" onClick={primary}><PlayIcon size={16} />{t.heStart}</button>
          )}
        </div>

        <div className="hearts-dock">
          <span className="hearts-state" role="status">{stateText}</span>
          <div className="dock-btns">
            <button className="btn btn-sm" onClick={primary}>
              {status === 'idle' || status === 'paused' ? <PlayIcon size={15} /> : <PauseIcon size={15} />}
              {label}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={restart}><RestartIcon size={15} />{t.heRestart}</button>
          </div>
          <label className="slider">
            <span>{t.heSpeed}</span>
            <input type="range" min={0.2} max={2.5} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))}
              style={{ '--fill': `${((speed - 0.2) / 2.3) * 100}%` } as CSSProperties} />
          </label>
          <label className="slider">
            <span>{t.heGlow}</span>
            <input type="range" min={0.4} max={1.6} step={0.05} value={glow} onChange={(e) => setGlow(Number(e.target.value))}
              style={{ '--fill': `${((glow - 0.4) / 1.2) * 100}%` } as CSSProperties} />
          </label>
        </div>
      </div>
    </Overlay>
  );
}
