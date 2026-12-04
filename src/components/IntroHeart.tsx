import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../app/context';

/**
 * The opening moment: one big heart, her name inside it, then the room.
 * It never waits for a tap, it never blocks for more than a few seconds, and any
 * tap, click or key lets it go early. It plays once per visit (the component is
 * mounted once, on app start) and it never touches the room's audio.
 */
export default function IntroHeart({ onDone }: { onDone: () => void }) {
  const { t, isAr } = useApp();
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    timers.current.push(window.setTimeout(onDone, 640));
  }, [onDone]);

  useEffect(() => {
    timers.current.push(window.setTimeout(finish, 3400));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);

    const list = timers.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      list.forEach((id) => window.clearTimeout(id));
    };
  }, [finish]);

  return (
    <div
      className={`intro-heart${isAr ? ' is-ar' : ''}${leaving ? ' is-leaving' : ''}`}
      onClick={finish}
      onTouchStart={finish}
      role="presentation"
    >
      <span className="intro-heart-veil" aria-hidden="true" />
      <span className="intro-heart-glow" aria-hidden="true" />

      <div className="intro-heart-stage">
        <svg className="intro-heart-art" viewBox="0 0 32 30" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="intro-heart-fill" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor="#d62845" />
              <stop offset="55%" stopColor="#a41632" />
              <stop offset="100%" stopColor="#4a0b1b" />
            </linearGradient>
          </defs>
          <path
            className="intro-heart-fill"
            d="M16 28.4C16 28.4 1.4 19.4 1.4 10.2 1.4 5.4 5.2 1.5 10 1.5c2.6 0 4.9 1.2 6 3.1 1.1-1.9 3.4-3.1 6-3.1 4.8 0 8.6 3.9 8.6 8.7 0 9.2-14.6 18.2-14.6 18.2Z"
          />
          <path
            className="intro-heart-edge"
            d="M16 28.4C16 28.4 1.4 19.4 1.4 10.2 1.4 5.4 5.2 1.5 10 1.5c2.6 0 4.9 1.2 6 3.1 1.1-1.9 3.4-3.1 6-3.1 4.8 0 8.6 3.9 8.6 8.7 0 9.2-14.6 18.2-14.6 18.2Z"
          />
        </svg>

        <div className="intro-heart-copy">
          <span className="intro-heart-name" lang="en" dir="ltr">SAMA</span>
          <span className="intro-heart-line" dir="auto">{t.introLine}</span>
        </div>
      </div>

      <p className="intro-heart-hint">{t.introSkip}</p>
    </div>
  );
}
