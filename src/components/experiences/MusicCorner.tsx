import { useEffect, useState } from 'react';
import { SPOTIFY_PLAYLIST } from '../../data/music';
import { useApp } from '../../app/context';
import { Overlay } from '../Overlay';
import { CloseIcon, ExternalIcon, RestartIcon } from '../Icons';

type Status = 'loading' | 'ready' | 'failed';

export default function MusicCorner({ onClose }: { onClose: () => void }) {
  const { t, discover } = useApp();
  const [status, setStatus] = useState<Status>(() => (navigator.onLine ? 'loading' : 'failed'));
  const [attempt, setAttempt] = useState(0);
  const [fast, setFast] = useState(false);

  // If Spotify has not answered after 12s (blocked, offline, slow) show a graceful fallback.
  useEffect(() => {
    if (status !== 'loading') return;
    const id = window.setTimeout(() => setStatus((s) => (s === 'loading' ? 'failed' : s)), 12000);
    return () => window.clearTimeout(id);
  }, [status, attempt]);

  useEffect(() => {
    const off = () => setStatus('failed');
    window.addEventListener('offline', off);
    return () => window.removeEventListener('offline', off);
  }, []);

  const retry = () => {
    setAttempt((n) => n + 1);
    setStatus(navigator.onLine ? 'loading' : 'failed');
  };

  const spin = () => {
    setFast((f) => !f);
    discover('vinyl');
  };

  return (
    <Overlay variant="screen" label={t.muTitle} onClose={onClose} className="music-overlay">
      <div className="xview music">
        <header className="xhdr">
          <h2 className="xtitle">{t.muTitle}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.back}><CloseIcon size={20} /></button>
        </header>

        <div className="music-grid">
          <div className="music-hero">
            <div className="sleeve">
              <button className={`vinyl ${fast ? 'fast' : ''}`} onClick={spin} aria-label={t.muSide}>
                <span className="vinyl-label">
                  <b lang="ar">عمرو دياب</b>
                  <small>AMR DIAB</small>
                </span>
              </button>
              <p className="sleeve-side">{t.muSide}</p>
            </div>
            <p className="lead">{t.muSub}</p>
          </div>

          <div className="music-player">
            <p className="player-title" dir="auto">{t.muPlaylist}</p>
            <div className="player-frame" data-status={status}>
              {status !== 'failed' && (
                <iframe
                  key={attempt}
                  title={t.muFrame}
                  src={SPOTIFY_PLAYLIST.embedUrl}
                  width="100%"
                  height="352"
                  loading="lazy"
                  allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  onLoad={() => setStatus('ready')}
                />
              )}
              {status === 'loading' && <p className="player-loading" role="status">{t.muLoading}</p>}
              {status === 'failed' && (
                <div className="player-fail" role="alert">
                  <h3>{t.muFailTitle}</h3>
                  <p className="muted">{t.muFailText}</p>
                  <div className="row-actions">
                    <a className="btn" href={SPOTIFY_PLAYLIST.directUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalIcon size={16} />{t.muOpen}
                    </a>
                    <button className="btn btn-ghost btn-sm" onClick={retry}><RestartIcon size={15} />{t.muRetry}</button>
                  </div>
                </div>
              )}
            </div>
            <p className="muted note">{t.muNote}</p>
            {status !== 'failed' && (
              <a className="text-btn" href={SPOTIFY_PLAYLIST.directUrl} target="_blank" rel="noopener noreferrer">
                <ExternalIcon size={15} />{t.muOpen}
              </a>
            )}
          </div>
        </div>
      </div>
    </Overlay>
  );
}
