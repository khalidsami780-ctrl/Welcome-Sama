import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../../app/context';
import { soundscape } from '../../utils/audio';
import { LETTERS, pickLetterIndex } from '../../data/letters';
import { Rose } from '../Rose';
import { ArrowIcon, MusicIcon } from '../Icons';

type State = 'sealed' | 'opening' | 'open';

export default function SceneLetter({ onNext, onMusic }: { onNext: () => void; onMusic: () => void }) {
  const { t, isAr } = useApp();
  const [state, setState] = useState<State>('sealed');
  const [letterIndex, setLetterIndex] = useState(-1);
  const timer = useRef<number>(0);
  const sealRef = useRef<HTMLButtonElement>(null);
  const letterRef = useRef<HTMLElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (state === 'open') letterRef.current?.focus({ preventScroll: true });
  }, [state]);

  const openLetter = () => {
    if (state !== 'sealed') return;
    soundscape.playBloomChime();
    setLetterIndex(pickLetterIndex());
    setState('opening');
    timer.current = window.setTimeout(() => setState('open'), 1700);
  };

  const lines = letterIndex >= 0 ? (isAr ? LETTERS[letterIndex].ar : LETTERS[letterIndex].en) : [];

  return (
    <section className="scene letter" aria-labelledby="letter-title">
      <header className="scene-head">
        <p className="eyebrow">{t.letterEyebrow}</p>
        <h2 id="letter-title" className="title">{t.letterTitle}</h2>
      </header>

      {state !== 'open' ? (
        <div className="env-wrap">
          <div className="env" data-state={state}>
            <div className="env-back" />
            <div className="env-paper" aria-hidden="true" />
            <div className="env-front" />
            <div className="env-flap" />
            <p className="env-to" aria-hidden="true"><small>{t.envFor}</small></p>
            <button ref={sealRef} className="seal" onClick={openLetter} aria-label={t.sealLabel} disabled={state !== 'sealed'}>
              <Rose tint="burgundy" bloom={0.9} size={34} sepals={false} />
            </button>
          </div>
          <p className="foot muted">{t.sealHint}</p>
        </div>
      ) : (
        <>
          <article ref={letterRef} className="paper" tabIndex={-1} aria-label={t.letterTitle}>
            <p className="paper-hello reveal" style={{ '--i': 0 } as CSSProperties}>{t.dear}</p>
            {lines.map((line, i) => (
              <p key={i} className="reveal" style={{ '--i': i + 1 } as CSSProperties}>{line}</p>
            ))}
            <p className="paper-sign reveal" style={{ '--i': lines.length + 1 } as CSSProperties}>{t.sign}</p>
          </article>
          <p className="muted foot paper-note reveal" style={{ '--i': lines.length + 2 } as CSSProperties}>{t.letterNote}</p>
        </>
      )}

      {state === 'open' && (
        <div className="row-actions reveal" style={{ '--i': lines.length + 2 } as CSSProperties}>
          <button className="btn btn-ghost" onClick={onMusic}><MusicIcon size={18} />{t.letterMusic}</button>
          <button className="btn" onClick={onNext}>{t.letterNext}<ArrowIcon size={16} className="i-flip" /></button>
        </div>
      )}
    </section>
  );
}
