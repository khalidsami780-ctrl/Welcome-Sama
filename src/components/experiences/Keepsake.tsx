import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { downloadCanvas, drawPostcard, loadPostcardFonts, POSTCARD_H, POSTCARD_W } from '../../graphics/postcard';
import type { PostcardConfig } from '../../graphics/postcard';
import { Overlay } from '../Overlay';
import { DownloadIcon } from '../Icons';

export default function Keepsake({ onClose }: { onClose: () => void }) {
  const { t, isAr } = useApp();
  const preview = useRef<HTMLCanvasElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);

  const config = useMemo<PostcardConfig>(() => ({
    arrangement: 'round', count: 7, tone: 'mixed', leaves: true, dust: true, ribbon: 'gold', paper: 'night',
    message: t.ksWish, from: '', heading: isAr ? 'سما' : 'Sama', brand: t.brand,
  }), [t, isAr]);

  useEffect(() => {
    let cancelled = false;
    void loadPostcardFonts().then(() => {
      const c = preview.current;
      const ctx = c?.getContext('2d');
      if (cancelled || !c || !ctx) return;
      c.width = 600;
      c.height = 750;
      drawPostcard(ctx, config, 600);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [config]);

  const save = async () => {
    await loadPostcardFonts();
    const c = document.createElement('canvas');
    c.width = POSTCARD_W;
    c.height = POSTCARD_H;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    drawPostcard(ctx, config, POSTCARD_W);
    downloadCanvas(c, 'the-red-room-keepsake.png');
  };

  return (
    <Overlay variant="card" label={t.ksTitle} onClose={onClose} initialFocus={btn}>
      <div className="card keepsake">
        <h2 className="title sm">{t.ksTitle}</h2>
        <p className="muted">{t.ksText}</p>
        <canvas ref={preview} className="ks-canvas" aria-label={t.ksTitle} role="img" data-ready={ready || undefined} />
        <div className="row-actions">
          <button ref={btn} className="btn" onClick={save} disabled={!ready}><DownloadIcon size={18} />{ready ? t.download : t.rendering}</button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>{t.close}</button>
        </div>
      </div>
    </Overlay>
  );
}
