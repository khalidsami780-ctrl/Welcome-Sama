import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { PETAL_NOTES } from '../../data/petalNotes';
import { useApp } from '../../app/context';
import { readStore, writeStore } from '../../app/storage';
import { fmt } from '../../i18n/copy';
import { triggerBreeze } from '../../app/bus';
import { soundscape } from '../../utils/audio';
import { Overlay } from '../Overlay';
import { CloseIcon, SparkIcon } from '../Icons';

const WISH_KEY = 'trr:wishes';
const COLORS = ['#a41632', '#c8223f', '#7a0f26', '#d62845', '#5e1021', '#e0506a'];
// Petals resting inside the jar: x, y, rotation, colour index
const PETALS: [number, number, number, number][] = [
  [70, 190, -20, 0], [105, 196, 10, 1], [138, 188, 25, 2], [88, 170, 40, 3], [122, 168, -35, 4], [100, 148, 5, 5],
  [66, 160, 60, 1], [140, 158, -55, 0], [84, 132, -15, 2], [116, 130, 30, 3], [100, 112, -5, 4], [78, 206, 15, 5],
  [124, 208, -10, 1], [100, 182, 70, 2],
];

function loadWishes(): string[] {
  try {
    const raw = readStore(WISH_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function shuffledOrder(): number[] {
  const last = PETAL_NOTES.length - 1; // the closing note always comes last
  const bag = Array.from({ length: last }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return [...bag, last];
}

export default function PetalJar({ onClose }: { onClose: () => void }) {
  const { t, isAr } = useApp();
  const [order] = useState(shuffledOrder);
  const [opened, setOpened] = useState(0);
  const [wish, setWish] = useState('');
  const [flights, setFlights] = useState(0);
  const [wishCount, setWishCount] = useState(() => loadWishes().length);
  const total = order.length;

  const note = opened > 0 ? PETAL_NOTES[order[(opened - 1) % total]] : null;
  const allDone = opened >= total;

  const pick = () => {
    soundscape.playRoseChime(opened % 6);
    setOpened((n) => n + 1);
  };

  const release = (e: FormEvent) => {
    e.preventDefault();
    const text = wish.trim();
    if (!text) return;
    writeStore(WISH_KEY, JSON.stringify([...loadWishes(), text].slice(-50)));
    setWishCount((n) => n + 1);
    setFlights((n) => n + 1);
    setWish('');
    soundscape.playBloomChime();
    triggerBreeze();
  };

  return (
    <Overlay variant="screen" label={t.xPetals} onClose={onClose} className="petals-overlay">
      <div className="xview petals">
        <header className="xhdr">
          <h2 className="xtitle">{t.xPetals}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.close}><CloseIcon size={20} /></button>
        </header>
        <p className="xintro muted">{t.pjIntro}</p>

        <div className="petals-grid">
          <div className="jar-wrap">
            <button className="jar" onClick={pick} aria-label={allDone ? t.pjNext : t.pjPick}>
              <svg viewBox="0 0 200 240" aria-hidden="true" focusable="false">
                <rect x="62" y="14" width="76" height="22" rx="6" fill="#b99a68" />
                <rect x="66" y="18" width="68" height="5" rx="2" fill="#dcc496" opacity="0.8" />
                <path d="M70 36h60v14c0 8 28 22 28 52v100c0 18-12 28-30 28H72c-18 0-30-10-30-28V102c0-30 28-44 28-52z" fill="rgb(255 255 255 / 0.04)" stroke="#b99a68" strokeOpacity="0.7" strokeWidth="1.6" />
                {PETALS.map(([x, y, r, c], i) => (
                  <ellipse key={i} cx={x} cy={y} rx="17" ry="9" transform={`rotate(${r} ${x} ${y})`} fill={COLORS[c]} opacity="0.92" />
                ))}
                <path d="M54 110c-2 40-2 90 4 120" stroke="#fff" strokeOpacity="0.16" strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>
              {opened > 0 && <span key={opened} className="jar-pop" aria-hidden="true" />}
            </button>
            <p className="jar-cap">{t.pjJar}</p>
          </div>

          <div className="petals-side">
            <div className="note-slot" role="status" aria-live="polite">
              {note ? (
                <article key={opened} className="note">
                  <p className="note-from">{t.pjFrom}</p>
                  <p className="note-text" dir="auto">{isAr ? note.ar : note.en}</p>
                  <p className="note-sign">{t.pjSign}</p>
                </article>
              ) : (
                <p className="note-empty muted">{t.pjPick}</p>
              )}
            </div>

            <div className="note-meta">
              {opened > 0 && <span className="muted">{allDone ? t.pjDone : fmt(t.pjCount, { n: opened, total })}</span>}
              <button className="btn btn-sm" onClick={pick}><SparkIcon size={16} />{opened === 0 ? t.pjPick : t.pjNext}</button>
            </div>

            <form className="wish" onSubmit={release}>
              <label className="field-label" htmlFor="pj-wish">{t.pjWishLabel}</label>
              <div className="wish-row">
                <input id="pj-wish" className="input" maxLength={80} value={wish} dir="auto" placeholder={t.pjWishPh} onChange={(e) => setWish(e.target.value)} />
                <button className="btn btn-ghost btn-sm" type="submit" disabled={!wish.trim()}>{t.pjRelease}</button>
              </div>
              <p className="muted wish-note">
                {flights > 0 ? t.pjReleased : t.pjWishNote}
                {wishCount > 0 && <> · {fmt(t.pjWishes, { n: wishCount })}</>}
              </p>
              {flights > 0 && <span key={flights} className="wish-petal" style={{ '--s': (flights % 3) - 1 } as CSSProperties} aria-hidden="true" />}
            </form>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
