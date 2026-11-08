import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { soundscape } from '../../utils/audio';
import { Rose } from '../Rose';
import { ArrowIcon } from '../Icons';

export default function SceneInvitation({ onEnter }: { onEnter: () => void }) {
  const { t, isAr, found, discover } = useApp();
  const [awake, setAwake] = useState(false);
  const [ripple, setRipple] = useState(0);
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const wake = () => {
    soundscape.playRoseChime(2);
    setAwake(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAwake(false), 1800);
  };

  const dew = () => {
    setRipple((n) => n + 1);
    discover('dew');
  };

  return (
    <section className="scene inv" aria-labelledby="inv-title">
      <p className="eyebrow reveal" style={{ '--i': 0 } as React.CSSProperties}>{t.invEyebrow}</p>

      <div className="inv-name reveal" style={{ '--i': 1 } as React.CSSProperties}>
        <h1 id="inv-title" className="inv-title">{t.invTitle}</h1>
        <span className="inv-alt" lang={isAr ? 'en' : 'ar'}>{t.invAlt}</span>
      </div>

      <div className="arch reveal" style={{ '--i': 2 } as React.CSSProperties}>
        <span className="arch-glow" aria-hidden="true" />
        <button className="arch-rose" onClick={wake} aria-label={t.invRose} style={{ '--b': awake ? 0.78 : 0.34 } as React.CSSProperties}>
          <Rose bloom={awake ? 0.78 : 0.34} className="sway" />
        </button>
        {!found.has('dew') && (
          <button className="dew" onClick={dew} aria-label={t.dew}><i /></button>
        )}
        {ripple > 0 && <span key={ripple} className="ripple" aria-hidden="true" />}
      </div>

      <p className="lead reveal" style={{ '--i': 3 } as React.CSSProperties}>{t.invTagline}</p>

      <button className="btn reveal" style={{ '--i': 4 } as React.CSSProperties} onClick={onEnter}>
        {t.invCta}
        <ArrowIcon size={16} className="i-flip" />
      </button>

      <p className="foot muted reveal" style={{ '--i': 5 } as React.CSSProperties}>{t.invFoot}</p>
    </section>
  );
}
