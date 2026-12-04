import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  KHALED_PICKS,
  SAMA_COLLECTION,
  SAMA_FAVORITES,
  isTrackPlayable,
} from '../../data/samaCollection';
import type { PlayableSamaTrack, SamaTrack } from '../../data/samaCollection';
import { useApp } from '../../app/context';
import { triggerStopAmbient } from '../../app/bus';
import { readStore, writeStore } from '../../app/storage';
import { Overlay } from '../Overlay';
import {
  CloseIcon,
  HeadphonesIcon,
  MuteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RestartIcon,
  SoundIcon,
  SparkIcon,
} from '../Icons';
import { AudioHaloVisualizer } from './AudioHaloVisualizer';

const VOL_KEY = 'trr:sama-vol';
const PLAYABLE_TRACKS: PlayableSamaTrack[] = SAMA_COLLECTION.filter(isTrackPlayable);

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function SamaMood({ onClose, initialTrackId }: { onClose: () => void; initialTrackId?: string }) {
  const { t, isAr } = useApp();
  const closeRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Web Audio analyser state (created lazily on first user play gesture)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  // A caller (the song of the day) can ask for one specific track to be selected first.
  const [startTrack] = useState<PlayableSamaTrack | undefined>(
    () => (initialTrackId ? PLAYABLE_TRACKS.find((item) => item.id === initialTrackId) : undefined) ?? PLAYABLE_TRACKS[0],
  );
  const [activeId, setActiveId] = useState<string>(() => startTrack?.id ?? '');
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [trackError, setTrackError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const seekingRef = useRef(false);
  const playTokenRef = useRef(0);

  const [volume, setVolume] = useState<number>(() => {
    const raw = readStore(VOL_KEY);
    if (raw === null) return 0.85;
    const v = Number(raw);
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.85;
  });
  const [muted, setMuted] = useState(false);

  const activeTrack: PlayableSamaTrack | undefined =
    PLAYABLE_TRACKS.find((item) => item.id === activeId) ?? PLAYABLE_TRACKS[0];

  // Keep native HTMLAudioElement volume and mute state synchronized
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (fadeRef.current !== null) {
      cancelAnimationFrame(fadeRef.current);
      fadeRef.current = null;
    }
    el.volume = volume;
    el.muted = muted;
  }, [volume, muted]);

  // Initialize initial track metadata without autoplaying, and clean up audio on unmount
  useEffect(() => {
    const el = audioRef.current;
    if (el && startTrack) {
      el.src = startTrack.audioUrl;
      el.load();
    }
    return () => {
      if (el) {
        el.pause();
        el.removeAttribute('src');
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, [startTrack]);

  const ensureAudioGraph = () => {
    const el = audioRef.current;
    if (!el) return;
    try {
      const Ctor =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      if (!audioCtxRef.current) {
        const ctx = new Ctor();
        const node = ctx.createAnalyser();
        node.fftSize = 64;
        node.smoothingTimeConstant = 0.82;
        const src = ctx.createMediaElementSource(el);
        src.connect(node);
        node.connect(ctx.destination);
        audioCtxRef.current = ctx;
        setAnalyser(node);
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => undefined);
      }
    } catch {
      // Fallback: <audio> still plays cleanly even if Web Audio analyser cannot attach
    }
  };

  // Tracks start and stop on a short fade instead of a hard cut.
  const fadeRef = useRef<number | null>(null);
  const fadeTo = (target: number, ms: number) => {
    const el = audioRef.current;
    if (!el) return;
    if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
    const from = el.volume;
    const started = performance.now();
    const step = () => {
      const p = Math.min(1, (performance.now() - started) / ms);
      el.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      fadeRef.current = p < 1 ? requestAnimationFrame(step) : null;
    };
    fadeRef.current = requestAnimationFrame(step);
  };

  const playElement = async (token: number) => {
    const el = audioRef.current;
    if (!el) return;
    triggerStopAmbient();
    ensureAudioGraph();
    el.volume = 0;
    try {
      await el.play();
      if (playTokenRef.current === token) fadeTo(volume, 650);
    } catch (err) {
      if (playTokenRef.current !== token) return;
      if ((err as DOMException)?.name === 'AbortError') return;
      setPlaying(false);
      setBuffering(false);
    }
  };

  const loadAndPlay = (track: PlayableSamaTrack) => {
    const el = audioRef.current;
    const token = ++playTokenRef.current;
    setActiveId(track.id);
    setCurrentTime(0);
    setDuration(0);
    setScrubTime(null);
    seekingRef.current = false;
    setTrackError(false);
    setBuffering(true);
    if (el) {
      el.pause();
      el.src = track.audioUrl;
      el.volume = volume;
      el.muted = muted;
      el.load();
      void playElement(token);
    }
  };

  const selectTrack = (track: SamaTrack) => {
    if (!isTrackPlayable(track)) return;
    if (activeTrack && track.id === activeTrack.id && !trackError) {
      togglePlay();
      return;
    }
    loadAndPlay(track);
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !activeTrack) return;
    if (trackError) {
      retryTrack();
      return;
    }
    if (el.paused) {
      const token = ++playTokenRef.current;
      setBuffering(el.readyState < 3);
      void playElement(token);
    } else {
      const token = ++playTokenRef.current;
      fadeTo(0, 200);
      window.setTimeout(() => {
        if (playTokenRef.current === token) audioRef.current?.pause();
      }, 210);
      setBuffering(false);
    }
  };

  const stepTrack = (delta: number) => {
    if (PLAYABLE_TRACKS.length === 0) return;
    const curIndex = activeTrack ? PLAYABLE_TRACKS.findIndex((x) => x.id === activeTrack.id) : 0;
    const nextIndex = (Math.max(0, curIndex) + delta + PLAYABLE_TRACKS.length) % PLAYABLE_TRACKS.length;
    loadAndPlay(PLAYABLE_TRACKS[nextIndex]);
  };

  const retryTrack = () => {
    if (!activeTrack) return;
    loadAndPlay(activeTrack);
  };

  const commitSeek = (value: number) => {
    const el = audioRef.current;
    setCurrentTime(value);
    setScrubTime(null);
    seekingRef.current = false;
    if (el && Number.isFinite(value)) {
      el.currentTime = value;
    }
  };

  const onSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    if (seekingRef.current) {
      setScrubTime(next);
    } else {
      commitSeek(next);
    }
  };

  const onVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setVolume(next);
    if (next > 0 && muted) setMuted(false);
    writeStore(VOL_KEY, String(next));
  };

  // The song keeps its identity outside the page: lock screen, headphones, car.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !activeTrack) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: isAr ? activeTrack.titleAr : activeTrack.titleEn,
      artist: (isAr ? activeTrack.artistAr : activeTrack.artistEn) ?? 'The Red Room',
      album: isAr ? 'الغرفة الحمراء' : 'The Red Room',
    });
    session.playbackState = playing ? 'playing' : 'paused';
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // Browser does not support this action; the in-page controls still work.
      }
    };
    set('play', () => {
      if (audioRef.current?.paused) togglePlay();
    });
    set('pause', () => {
      if (audioRef.current && !audioRef.current.paused) togglePlay();
    });
    set('nexttrack', () => stepTrack(1));
    set('previoustrack', () => stepTrack(-1));
  }, [activeTrack, isAr, playing]);

  const displayedTime = scrubTime ?? currentTime;
  const progressPct = duration > 0 ? Math.min(100, (displayedTime / duration) * 100) : 0;
  const volumePct = (muted ? 0 : volume) * 100;

  const activeArtist = activeTrack ? (isAr ? activeTrack.artistAr : activeTrack.artistEn) : undefined;
  const heroStyle = activeTrack
    ? ({
        '--art-from': activeTrack.artwork.from,
        '--art-to': activeTrack.artwork.to,
        '--art-accent': activeTrack.artwork.accent,
        '--art-glow': activeTrack.artwork.glow,
      } as CSSProperties)
    : undefined;

  const renderTrackCard = (item: SamaTrack, idxInGroup: number) => {
    const playable = isTrackPlayable(item);
    const isActive = activeTrack?.id === item.id;
    const artist = isAr ? item.artistAr : item.artistEn;
    const primaryTitle = isAr ? item.titleAr : item.titleEn;
    const secondaryTitle = isAr ? item.titleEn : item.titleAr;
    const cardStyle = {
      '--art-from': item.artwork.from,
      '--art-to': item.artwork.to,
      '--art-accent': item.artwork.accent,
    } as CSSProperties;

    return (
      <li key={item.id}>
        <button
          type="button"
          className={`sm-card${isActive ? ' is-active' : ''}${!playable ? ' is-unavailable' : ''}`}
          style={cardStyle}
          disabled={!playable}
          aria-current={isActive ? 'true' : undefined}
          aria-disabled={!playable || undefined}
          onClick={() => selectTrack(item)}
        >
          <span className="sm-thumb" aria-hidden="true">
            <span className="sm-thumb-ring" />
            {isActive && playing ? (
              <span className="eq sm"><i /><i /><i /></span>
            ) : (
              <span className="sm-thumb-no" dir="ltr">{String(idxInGroup + 1).padStart(2, '0')}</span>
            )}
          </span>

          <span className="sm-card-meta">
            <span className="sm-card-title" dir="auto">{primaryTitle}</span>
            <span className="sm-card-sub">
              <span dir="auto">{secondaryTitle}</span>
              {artist && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="sm-card-artist">{artist}</span>
                </>
              )}
            </span>
          </span>

          <span className="sm-card-end">
            {playable ? (
              <span className="sm-state-pill" dir="ltr">
                {isActive && playing ? t.smNowPlayingTag : (item.format ?? 'audio').toUpperCase()}
              </span>
            ) : (
              <span className="sm-pending-pill">{t.smPendingBadge}</span>
            )}
          </span>
        </button>
      </li>
    );
  };

  return (
    <Overlay variant="screen" label={t.smTitle} onClose={onClose} className="sama-mood-overlay" initialFocus={closeRef}>
      <div className="xview sama-mood" style={heroStyle}>
        <header className="xhdr">
          <div className="sm-hdr-id">
            <span className="sm-eyebrow-pill">
              <HeadphonesIcon size={14} />
              <span>{t.smEyebrow}</span>
            </span>
            <h2 className="xtitle">{t.smTitle}</h2>
          </div>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label={t.back}>
            <CloseIcon size={20} />
          </button>
        </header>

        <p className="xintro muted">{t.smIntro}</p>

        {/* Single persistent HTMLAudioElement so Web Audio AnalyserNode stays attached across tracks */}
        <audio
          ref={audioRef}
          preload="metadata"
          crossOrigin="anonymous"
          onLoadStart={() => setBuffering(true)}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
            setBuffering(false);
          }}
          onCanPlay={() => setBuffering(false)}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => {
            triggerStopAmbient();
            setPlaying(true);
            setBuffering(false);
            setTrackError(false);
          }}
          onPlay={() => {
            triggerStopAmbient();
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            if (!seekingRef.current) {
              setCurrentTime(e.currentTarget.currentTime);
            }
          }}
          onEnded={() => stepTrack(1)}
          onError={() => {
            setPlaying(false);
            setBuffering(false);
            setTrackError(true);
          }}
        />

        <div className="sm-layout">
          {/* Left / Top Column: Intimate Sanctuary Console */}
          <section className="sm-console" aria-label={t.smPlayerLabel}>
            <div className="sm-stage">
              <div className={`sm-medallion-wrap${playing ? ' is-playing' : ''}`}>
                <AudioHaloVisualizer
                  analyser={analyser}
                  playing={playing}
                  accent={activeTrack?.artwork.accent ?? '#dcc496'}
                />
                <button
                  type="button"
                  className="sm-medallion"
                  onClick={togglePlay}
                  disabled={!activeTrack}
                  aria-label={playing ? t.smPause : t.smPlay}
                >
                  <span className="sm-medallion-sheen" aria-hidden="true" />
                  <span className="sm-medallion-core">
                    <span className="sm-medallion-mark" lang="ar">س</span>
                    <small className="sm-medallion-sub" dir="auto">
                      {activeTrack ? (isAr ? activeTrack.titleAr : activeTrack.titleEn) : ''}
                    </small>
                  </span>
                </button>
              </div>

              {activeTrack && (
                <div className="sm-now-meta">
                  <span className="sm-cat-badge">
                    {activeTrack.category === 'sama-favorites' ? (
                      <>
                        <SparkIcon size={13} />
                        {t.smGroupABadge}
                      </>
                    ) : (
                      t.smGroupBBadge
                    )}
                  </span>
                  <h3 className="sm-now-title" dir="auto">{isAr ? activeTrack.titleAr : activeTrack.titleEn}</h3>
                  <p className="sm-now-sub muted" dir="auto">
                    {isAr ? activeTrack.titleEn : activeTrack.titleAr}
                    {activeArtist ? ` · ${activeArtist}` : ''}
                  </p>
                </div>
              )}
            </div>

            {trackError ? (
              <div className="sm-error" role="alert">
                <p>{t.smTrackErr}</p>
                <div className="row-actions">
                  <button type="button" className="btn btn-sm" onClick={retryTrack}>
                    <RestartIcon size={15} />
                    {t.smRetry}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => stepTrack(1)}>
                    {t.smSkipNext}
                  </button>
                </div>
              </div>
            ) : (
              <div className="sm-controls-card">
                <div className="sm-scrub" dir="ltr">
                  <span className="sm-clock">{formatClock(displayedTime)}</span>
                  <input
                    type="range"
                    aria-label={t.smSeek}
                    min={0}
                    max={duration > 0 ? duration : 100}
                    step={0.25}
                    disabled={duration <= 0}
                    value={Math.min(displayedTime, duration > 0 ? duration : 100)}
                    onPointerDown={() => { seekingRef.current = true; }}
                    onTouchStart={() => { seekingRef.current = true; }}
                    onChange={onSeekChange}
                    onPointerUp={() => { if (seekingRef.current) commitSeek(scrubTime ?? currentTime); }}
                    onTouchEnd={() => { if (seekingRef.current) commitSeek(scrubTime ?? currentTime); }}
                    onBlur={() => { if (seekingRef.current) commitSeek(scrubTime ?? currentTime); }}
                    style={{ '--fill': `${progressPct}%` } as CSSProperties}
                  />
                  <span className="sm-clock">{duration > 0 ? formatClock(duration) : (buffering ? '…' : '--:--')}</span>
                </div>

                <div className="sm-transport" dir="ltr">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => stepTrack(-1)}
                    disabled={PLAYABLE_TRACKS.length < 2}
                    aria-label={t.smPrev}
                    title={t.smPrev}
                  >
                    <PrevIcon size={18} />
                  </button>

                  <button
                    type="button"
                    className="btn sm-play-btn"
                    onClick={togglePlay}
                    disabled={!activeTrack}
                    aria-label={playing ? t.smPause : t.smPlay}
                  >
                    {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    <span>{buffering && !playing ? t.smLoading : playing ? t.smPause : t.smPlay}</span>
                  </button>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => stepTrack(1)}
                    disabled={PLAYABLE_TRACKS.length < 2}
                    aria-label={t.smNext}
                    title={t.smNext}
                  >
                    <NextIcon size={18} />
                  </button>
                </div>

                <div className="sm-volume" dir="ltr">
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => setMuted((m) => !m)}
                    aria-pressed={muted}
                    aria-label={muted ? t.smUnmute : t.smMute}
                    title={muted ? t.smUnmute : t.smMute}
                  >
                    {muted || volume === 0 ? <MuteIcon size={17} /> : <SoundIcon size={17} />}
                  </button>
                  <input
                    type="range"
                    aria-label={t.smVolume}
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={onVolumeChange}
                    style={{ '--fill': `${volumePct}%` } as CSSProperties}
                  />
                </div>

                <p className="sm-status muted" role="status">
                  {buffering ? t.smBuffering : playing ? t.smPlayingStatus : t.smReadyStatus}
                </p>
              </div>
            )}
          </section>

          {/* Right / Bottom Column: Two Visually Distinguishable Collections */}
          <div className="sm-collections">
            <section className="sm-group sm-group-fav" aria-labelledby="sm-group-a">
              <header className="sm-group-head">
                <div className="sm-group-title-row">
                  <span className="sm-group-dot fav" aria-hidden="true" />
                  <h3 id="sm-group-a" className="sm-group-title">{t.smGroupATitle}</h3>
                  <span className="sm-group-count" dir="ltr">{SAMA_FAVORITES.length}</span>
                </div>
                <p className="sm-group-desc muted">{t.smGroupADesc}</p>
              </header>
              <ol className="sm-list">
                {SAMA_FAVORITES.map((item, i) => renderTrackCard(item, i))}
              </ol>
            </section>

            <section className="sm-group sm-group-picks" aria-labelledby="sm-group-b">
              <header className="sm-group-head">
                <div className="sm-group-title-row">
                  <span className="sm-group-dot picks" aria-hidden="true" />
                  <h3 id="sm-group-b" className="sm-group-title">{t.smGroupBTitle}</h3>
                  <span className="sm-group-count" dir="ltr">{KHALED_PICKS.length}</span>
                </div>
                <p className="sm-group-desc muted">{t.smGroupBDesc}</p>
              </header>
              <ol className="sm-list">
                {KHALED_PICKS.map((item, i) => renderTrackCard(item, i))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
