import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ROSES, SEVENTH } from '../../data/roses';
import { useApp } from '../../app/context';
import { fmt } from '../../i18n/copy';
import { triggerBreeze } from '../../app/bus';
import { soundscape } from '../../utils/audio';
import { Rose } from '../Rose';
import { ArrowIcon, BouquetIcon, DownloadIcon, RestartIcon } from '../Icons';

/** Star positions inside a 360 x 420 sky, one per rose (the seventh sits on top). */
const STARS: [number, number][] = [[180, 78], [72, 132], [288, 132], [60, 282], [300, 286], [180, 374]];
const SEVENTH_POS: [number, number] = [180, 28];
const LOOP = [1, 0, 2, 4, 5, 3, 1];

interface Props {
  onKeepsake: () => void;
  onBouquet: () => void;
  onReplay: () => void;
  onNext: () => void;
}

export default function SceneFinale({ onKeepsake, onBouquet, onReplay, onNext }: Props) {
  const { t, isAr, found } = useApp();
  const [active, setActive] = useState<number | 'seventh' | null>(null);
  const hasSeventh = found.has('seventh');

  useEffect(() => {
    const id = window.setTimeout(triggerBreeze, 700);
    return () => window.clearTimeout(id);
  }, []);

  const line = LOOP.map((i, k) => `${k === 0 ? 'M' : 'L'}${STARS[i][0]} ${STARS[i][1]}`).join(' ');
  const caption =
    active === null
      ? { name: '', verse: t.finLine }
      : active === 'seventh'
        ? { name: isAr ? SEVENTH.nameAr : SEVENTH.nameEn, verse: isAr ? SEVENTH.verseAr : SEVENTH.verseEn }
        : { name: isAr ? ROSES[active].nameAr : ROSES[active].nameEn, verse: isAr ? ROSES[active].verseAr : ROSES[active].verseEn };

  const pick = (i: number | 'seventh') => {
    soundscape.playRoseChime(typeof i === 'number' ? i : 6);
    setActive(i);
  };

  const pos = (p: [number, number]) => ({ '--x': `${(p[0] / 360) * 100}%`, '--y': `${(p[1] / 420) * 100}%` }) as CSSProperties;

  return (
    <section className="scene finale" aria-labelledby="fin-title">
      <header className="scene-head">
        <p className="eyebrow">{t.finEyebrow}</p>
        <h2 id="fin-title" className="title">{t.finTitle}</h2>
      </header>

      <div className="sky">
        <svg viewBox="0 0 360 420" className="sky-lines" aria-hidden="true" preserveAspectRatio="none">
          <path d={line} pathLength={1} className="constellation" />
          {hasSeventh && <path d={`M${SEVENTH_POS[0]} ${SEVENTH_POS[1]} L${STARS[0][0]} ${STARS[0][1]}`} pathLength={1} className="constellation seventh-line" />}
        </svg>
        <div className="sky-rose"><Rose tint="crimson" bloom={1} className="sway" /></div>
        {STARS.map((p, i) => (
          <button
            key={i}
            className="star"
            style={{ ...pos(p), '--t': `${i * 0.7}s` } as CSSProperties}
            aria-label={fmt(t.starAria, { name: isAr ? ROSES[i].nameAr : ROSES[i].nameEn })}
            aria-pressed={active === i}
            onClick={() => pick(i)}
          >
            <i />
          </button>
        ))}
        {hasSeventh && (
          <button
            className="star gold"
            style={pos(SEVENTH_POS)}
            aria-label={fmt(t.starAria, { name: isAr ? SEVENTH.nameAr : SEVENTH.nameEn })}
            aria-pressed={active === 'seventh'}
            onClick={() => pick('seventh')}
          >
            <i />
          </button>
        )}
      </div>

      <div className="caption" role="status" aria-live="polite">
        {caption.name && <p className="caption-name">{caption.name}</p>}
        <p className="caption-verse">{caption.verse}</p>
        {active === null && <p className="muted foot">{t.finHint}</p>}
      </div>

      <div className="row-actions">
        <button className="btn" onClick={onNext}>{t.finNext}<ArrowIcon size={16} className="i-flip" /></button>
        <button className="btn btn-ghost btn-sm" onClick={onKeepsake}><DownloadIcon size={16} />{t.finKeepsake}</button>
        <button className="btn btn-ghost btn-sm" onClick={onBouquet}><BouquetIcon size={16} />{t.finBouquet}</button>
      </div>
      <button className="text-btn" onClick={onReplay}><RestartIcon size={16} />{t.finReplay}</button>
    </section>
  );
}
