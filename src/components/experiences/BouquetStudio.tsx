import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '../../app/context';
import { downloadCanvas, drawPostcard, loadPostcardFonts, POSTCARD_H, POSTCARD_W } from '../../graphics/postcard';
import type { Arrangement, Paper, PostcardConfig, Ribbon, Tone } from '../../graphics/postcard';
import { soundscape } from '../../utils/audio';
import { Overlay } from '../Overlay';
import { CloseIcon, DiceIcon, DownloadIcon, MinusIcon, PlusIcon } from '../Icons';

interface Option<T extends string> { value: T; label: string; swatch?: string }

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Option<T>[]; onChange: (v: T) => void }) {
  return (
    <div className="field">
      <span className="field-label" id={`seg-${label}`}>{label}</span>
      <div className="seg" role="radiogroup" aria-labelledby={`seg-${label}`}>
        {options.map((o) => (
          <button key={o.value} role="radio" aria-checked={value === o.value} className="seg-btn" onClick={() => onChange(o.value)}>
            {o.swatch && <span className="swatch" style={{ background: o.swatch }} />}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
      <span>{label}</span>
      <i aria-hidden="true" />
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {children}
    </div>
  );
}

export default function BouquetStudio({ onClose }: { onClose: () => void }) {
  const { t } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [cfg, setCfg] = useState<PostcardConfig>(() => ({
    arrangement: 'round', count: 5, tone: 'crimson', leaves: true, dust: true, ribbon: 'gold', paper: 'night',
    message: t.bqMsgs[0], from: '', brand: t.brand,
  }));
  const set = <K extends keyof PostcardConfig>(k: K, v: PostcardConfig[K]) => setCfg((c) => ({ ...c, [k]: v }));

  useEffect(() => {
    let live = true;
    void loadPostcardFonts().then(() => live && setFontsReady(true));
    return () => { live = false; };
  }, []);

  // The brand line always follows the active language
  const card = useMemo(() => ({ ...cfg, brand: t.brand }), [cfg, t.brand]);

  // Redraw the preview (batched into one frame so fast typing never stacks work)
  useEffect(() => {
    if (!fontsReady) return;
    const raf = requestAnimationFrame(() => {
      const c = canvasRef.current;
      const ctx = c?.getContext('2d');
      if (!c || !ctx) return;
      c.width = 540;
      c.height = 675;
      drawPostcard(ctx, card, 540);
    });
    return () => cancelAnimationFrame(raf);
  }, [card, fontsReady]);

  const surprise = () => {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    soundscape.playBloomChime();
    setCfg((c) => ({
      ...c,
      arrangement: pick<Arrangement>(['round', 'cascade', 'fan']),
      tone: pick<Tone>(['crimson', 'burgundy', 'mixed']),
      paper: pick<Paper>(['night', 'velvet', 'ivory']),
      ribbon: pick<Ribbon>(['gold', 'ivory', 'crimson']),
      count: 3 + Math.floor(Math.random() * 7),
      message: pick(t.bqMsgs),
    }));
  };

  const save = async () => {
    await loadPostcardFonts();
    const c = document.createElement('canvas');
    c.width = POSTCARD_W;
    c.height = POSTCARD_H;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    drawPostcard(ctx, card, POSTCARD_W);
    downloadCanvas(c, 'my-bouquet-postcard.png');
  };

  return (
    <Overlay variant="screen" label={t.bqTitle} onClose={onClose} className="studio-overlay">
      <div className="xview">
        <header className="xhdr">
          <h2 className="xtitle">{t.bqTitle}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.close}><CloseIcon size={20} /></button>
        </header>
        <p className="xintro muted">{t.bqIntro}</p>

        <div className="studio">
          <div className="studio-preview">
            <canvas ref={canvasRef} className="studio-canvas" role="img" aria-label={t.bqPreview} />
          </div>

          <div className="studio-controls">
            <Segmented label={t.bqShape} value={cfg.arrangement} onChange={(v) => set('arrangement', v)}
              options={[{ value: 'round', label: t.bqRound }, { value: 'cascade', label: t.bqCascade }, { value: 'fan', label: t.bqFan }]} />

            <Field label={t.bqCount}>
              <div className="stepper">
                <button className="icon-btn" onClick={() => set('count', Math.max(3, cfg.count - 1))} disabled={cfg.count <= 3} aria-label={t.bqLess}><MinusIcon size={18} /></button>
                <output aria-live="polite">{cfg.count}</output>
                <button className="icon-btn" onClick={() => set('count', Math.min(9, cfg.count + 1))} disabled={cfg.count >= 9} aria-label={t.bqMore}><PlusIcon size={18} /></button>
              </div>
            </Field>

            <Segmented label={t.bqTone} value={cfg.tone} onChange={(v) => set('tone', v)}
              options={[
                { value: 'crimson', label: t.bqCrimson, swatch: '#c41e3a' },
                { value: 'burgundy', label: t.bqBurgundy, swatch: '#6a1328' },
                { value: 'mixed', label: t.bqMixed, swatch: 'linear-gradient(135deg,#c41e3a,#dcc496)' },
              ]} />

            <Segmented label={t.bqPaper} value={cfg.paper} onChange={(v) => set('paper', v)}
              options={[
                { value: 'night', label: t.bqNight, swatch: '#14080c' },
                { value: 'velvet', label: t.bqVelvet, swatch: '#5e1021' },
                { value: 'ivory', label: t.bqIvory, swatch: '#f4e9df' },
              ]} />

            <Segmented label={t.bqRibbon} value={cfg.ribbon} onChange={(v) => set('ribbon', v)}
              options={[
                { value: 'gold', label: t.bqGold, swatch: '#dcc496' },
                { value: 'ivory', label: t.bqIvory, swatch: '#f4e9df' },
                { value: 'crimson', label: t.bqCrimson, swatch: '#d62845' },
              ]} />

            <Field label={t.bqExtras}>
              <div className="switches">
                <Switch label={t.bqLeaves} checked={cfg.leaves} onChange={(v) => set('leaves', v)} />
                <Switch label={t.bqDust} checked={cfg.dust} onChange={(v) => set('dust', v)} />
              </div>
            </Field>

            <div className="field">
              <label className="field-label" htmlFor="bq-msg">{t.bqMessage}</label>
              <textarea id="bq-msg" className="input" rows={3} maxLength={90} value={cfg.message} placeholder={t.bqPlaceholder}
                dir="auto" onChange={(e) => set('message', e.target.value)} />
              <div className="ideas" aria-label={t.bqIdeas}>
                {t.bqMsgs.map((m) => (
                  <button key={m} className="idea" onClick={() => set('message', m)}>{m}</button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="bq-from">{t.bqFrom}</label>
              <input id="bq-from" className="input" maxLength={24} value={cfg.from} placeholder={t.bqFromPh} dir="auto"
                onChange={(e) => set('from', e.target.value)} />
            </div>

            <div className="studio-actions">
              <button className="btn btn-ghost" onClick={surprise}><DiceIcon size={18} />{t.bqSurprise}</button>
              <button className="btn" onClick={save} disabled={!fontsReady}><DownloadIcon size={18} />{t.bqDownload}</button>
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
