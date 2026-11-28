import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { STORY } from '../../story/story.config';
import type { FramePhoto } from '../../story/story.config';
import { daysBetween, formatDm, todayYmd, upcomingMilestones, weekdayName } from '../../story/dates';
import type { MilestoneKey } from '../../story/dates';
import { useApp } from '../../app/context';
import { fmt } from '../../i18n/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ArrowIcon } from '../Icons';

function Frame({ photo }: { photo: FramePhoto }) {
  const { t, isAr } = useApp();
  const [failed, setFailed] = useState(false);
  const caption = isAr ? photo.captionAr : photo.captionEn;
  return (
    <figure className="frame">
      <div className="frame-img">
        {failed ? (
          <span className="frame-miss">{t.frameMissing}</span>
        ) : (
          <img src={photo.src} alt={caption} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        )}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export default function SceneDate({ onNext }: { onNext: () => void }) {
  const { t, lang } = useApp();
  const reduced = useReducedMotion();
  const countRef = useRef<HTMLSpanElement>(null);
  const [today] = useState(todayYmd);
  const [shown, setShown] = useState(false);
  const { anchor, firstVersion, secretLine, photos } = STORY;

  const since = daysBetween(anchor, today);
  const secret = secretLine[lang] || secretLine[lang === 'ar' ? 'en' : 'ar'];
  const milestones = upcomingMilestones(anchor, today);
  const labels: Record<MilestoneKey, string> = { next17: t.mNext17, d100: t.mD100, m6: t.mM6, y1: t.mY1 };
  const rel = (n: number) => (n === 0 ? t.mToday : n === 1 ? t.mTomorrow : fmt(t.mIn, { n }));

  // Count up after the two numbers have met.
  useEffect(() => {
    const el = countRef.current;
    if (!el) return;
    const target = Math.abs(since);
    if (reduced || target === 0) {
      el.textContent = String(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0 - 1100) / 1800));
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [since, reduced]);

  const dm = `${anchor.day}/${anchor.month}`;
  const idx = (n: number) => ({ '--i': n }) as CSSProperties;

  return (
    <section className="scene date" aria-labelledby="date-title">
      <p className="eyebrow reveal" style={idx(0)}>{t.dateEyebrow}</p>

      <h2 id="date-title" className="date-big" aria-label={dm}>
        <span className="dn dn-a" aria-hidden="true">{anchor.day}</span>
        <i className="slash" aria-hidden="true" />
        <span className="dn dn-b" aria-hidden="true">{anchor.month}</span>
      </h2>

      <div className="date-count reveal" style={idx(3)}>
        {since === 0 ? (
          <span className="count-label">{t.dateToday}</span>
        ) : (
          <>
            <span ref={countRef} className="count">0</span>
            <span className="count-label">{since > 0 ? t.dateSince : t.dateFuture}</span>
          </>
        )}
      </div>

      <ul className="facts">
        <li className="reveal" style={idx(4)}>{fmt(t.dateWeek, { weekday: weekdayName(anchor, lang) })}</li>
        <li className="reveal" style={idx(5)}>{fmt(t.dateFirst, { d: formatDm(firstVersion) })}</li>
      </ul>

      {secret && (
        <div className="secret reveal" style={idx(6)}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShown((s) => !s)} aria-expanded={shown} aria-controls="secret-line">
            {shown ? t.dateHide : t.dateReveal}
          </button>
          <p id="secret-line" className="secret-line" hidden={!shown} dir="auto">{secret}</p>
        </div>
      )}

      {photos.length > 0 && (
        <div className="frames reveal" style={idx(6)}>
          <h3 className="sheet-h">{t.dateFrames}</h3>
          <div className="frames-row">{photos.map((p) => <Frame key={p.src} photo={p} />)}</div>
        </div>
      )}

      <div className="ms reveal" style={idx(7)}>
        <h3 className="sheet-h">{t.dateNext}</h3>
        <ul className="ms-list">
          {milestones.map((m) => (
            <li key={m.key}>
              <span className="ms-name">{labels[m.key]}</span>
              <span className="ms-date">{formatDm(m.date)}</span>
              <span className="ms-in">{rel(m.daysLeft)}</span>
            </li>
          ))}
        </ul>
      </div>

      <button className="btn reveal" style={idx(8)} onClick={onNext}>
        {t.dateNextCta}
        <ArrowIcon size={16} className="i-flip" />
      </button>
    </section>
  );
}
