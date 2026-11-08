import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ROSES, SEVENTH } from '../../data/roses';
import type { RoseData } from '../../types';
import { useApp } from '../../app/context';
import { fmt } from '../../i18n/copy';
import { triggerBreeze } from '../../app/bus';
import { soundscape } from '../../utils/audio';
import { Overlay } from '../Overlay';
import { Rose } from '../Rose';
import { ArrowIcon, BreezeIcon } from '../Icons';

type Selected = { kind: 'rose'; index: number } | { kind: 'seventh' } | null;

export default function SceneGarden({ onNext }: { onNext: () => void }) {
  const { t, isAr, found, discover } = useApp();
  const [read, setRead] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Selected>(null);
  const [flying, setFlying] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const seventhVisible = read.size >= 5 || found.has('seventh');

  const open = (index: number) => {
    soundscape.playRoseChime(index);
    setSelected({ kind: 'rose', index });
    setRead((prev) => new Set(prev).add(ROSES[index].id));
  };

  const openSeventh = () => {
    soundscape.playBloomChime();
    setSelected({ kind: 'seventh' });
    discover('seventh');
  };

  const bug = () => {
    setFlying(true);
    window.setTimeout(() => discover('ladybug'), 500);
  };

  const card = (() => {
    if (!selected) return null;
    if (selected.kind === 'seventh') {
      return { tint: 'gold' as const, name: isAr ? SEVENTH.nameAr : SEVENTH.nameEn, verse: isAr ? SEVENTH.verseAr : SEVENTH.verseEn, trait: '', scent: '', no: '7' };
    }
    const r: RoseData = ROSES[selected.index];
    return {
      tint: r.tint, name: isAr ? r.nameAr : r.nameEn, verse: isAr ? r.verseAr : r.verseEn,
      trait: isAr ? r.traitAr : r.traitEn, scent: isAr ? r.scentAr : r.scentEn, no: String(selected.index + 1),
    };
  })();

  return (
    <section className="scene garden" aria-labelledby="garden-title">
      <header className="scene-head">
        <p className="eyebrow">{t.gardenEyebrow}</p>
        <h2 id="garden-title" className="title">{t.gardenTitle}</h2>
      </header>

      <div className="garden-stage">
        <svg className="garden-back" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
          <path d="M8 492V200C8 90 92 8 200 8s192 82 192 192v292z" fill="none" stroke="rgb(185 154 104 / 0.38)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M22 492V205C22 100 100 22 200 22s178 78 178 183v287z" fill="none" stroke="rgb(185 154 104 / 0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {[[40, 470, -20], [92, 484, 10], [310, 480, -8], [362, 466, 24], [200, 492, 0]].map(([x, y, r], i) => (
            <path key={i} d="M0 0C-12-24-10-58 0-96 10-58 12-24 0 0z" transform={`translate(${x} ${y}) rotate(${r})`} fill="#14301a" opacity={0.7} />
          ))}
        </svg>

        {ROSES.map((r, i) => {
          const isRead = read.has(r.id);
          return (
            <button
              key={r.id}
              className="gr"
              data-read={isRead || undefined}
              onClick={() => open(i)}
              aria-label={isAr ? r.nameAr : r.nameEn}
              style={{ '--x': `${r.x}%`, '--y': `${r.y}%`, '--sc': r.scale, '--d': `${i * 110}ms` } as CSSProperties}
            >
              <Rose tint={r.tint} bloom={0.8} />
              {!isRead && <span className="gr-ping" aria-hidden="true" />}
              {isRead && <span className="gr-name">{isAr ? r.nameAr : r.nameEn}</span>}
            </button>
          );
        })}

        {seventhVisible && (
          <button className="gr seventh" onClick={openSeventh} aria-label={t.seventhTap} style={{ '--x': '50%', '--y': '11%', '--sc': 0.8, '--d': '0ms' } as CSSProperties}>
            <Rose tint="gold" bloom={0.9} />
            <span className="gr-glint" aria-hidden="true" />
          </button>
        )}

        {!found.has('ladybug') && (
          <button className={`bug ${flying ? 'fly' : ''}`} onClick={bug} aria-label={t.ladybug} disabled={flying}>
            <i />
          </button>
        )}
      </div>

      <div className="garden-meta" role="status" aria-live="polite">
        <span className="pips" aria-hidden="true">
          {ROSES.map((r) => <i key={r.id} className={read.has(r.id) ? 'on' : ''} />)}
        </span>
        <span className="muted">
          {read.size === 0
            ? t.gardenHint
            : read.size === 5 && !found.has('seventh')
              ? t.gardenSeventh
              : fmt(t.gardenCount, { n: read.size, total: ROSES.length })}
        </span>
      </div>

      <div className="row-actions">
        <button className="icon-btn" onClick={() => { soundscape.playPetalBreeze(); triggerBreeze(); }} aria-label={t.breeze} title={t.breeze}>
          <BreezeIcon size={20} />
        </button>
        <button className="btn" onClick={onNext}>
          {t.gardenLetter}
          <ArrowIcon size={16} className="i-flip" />
        </button>
      </div>

      {card && (
        <Overlay variant="card" label={card.name} onClose={() => setSelected(null)} initialFocus={closeRef}>
          <div className="card rose-card">
            <Rose tint={card.tint} bloom={1} size={132} className="sway" />
            <p className="eyebrow">{card.no} / 7</p>
            <h2 className="title sm">{card.name}</h2>
            <p className="rc-verse">{card.verse}</p>
            {card.trait && <p className="rc-trait">{card.trait}</p>}
            {card.scent && <p className="rc-scent"><b>{t.scent}</b> {card.scent}</p>}
            <button ref={closeRef} className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>{t.gotIt}</button>
          </div>
        </Overlay>
      )}
    </section>
  );
}
