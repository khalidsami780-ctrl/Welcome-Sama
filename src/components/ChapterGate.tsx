import { useEffect, useRef } from 'react';
import { STORY } from '../story/story.config';
import { formatDm } from '../story/dates';
import { useApp } from '../app/context';
import { fmt } from '../i18n/copy';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Overlay } from './Overlay';

/** The cinematic doorway between Chapter One and Chapter Two. Opaque, isolated, skippable. */
export function ChapterGate({ onDone }: { onDone: () => void }) {
  const { t } = useApp();
  const reduced = useReducedMotion();
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = window.setTimeout(onDone, reduced ? 1400 : 4900);
    return () => window.clearTimeout(id);
  }, [onDone, reduced]);

  return (
    <Overlay variant="screen" label={t.gateTitle} onClose={onDone} className="gate" initialFocus={skip}>
      <div className="gate-inner">
        <p className="gate-k">{fmt(t.gateKicker, { d: formatDm(STORY.firstVersion) })}</p>
        <h2 className="gate-title">{t.gateTitle}</h2>
        <p className="gate-sub">{fmt(t.gateSub, { d: formatDm(STORY.anchor) })}</p>
        <button ref={skip} className="text-btn gate-skip" onClick={onDone}>{t.gateSkip}</button>
      </div>
    </Overlay>
  );
}
