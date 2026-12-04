import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { PauseIcon, PlayIcon } from '../Icons';

interface TrackPlayerProps {
  src: string;
  label: string;
}

function clock(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const total = Math.floor(value);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * The room's own player, used wherever a single track plays outside Sama's Mood.
 * The native browser control is functional but looks nothing like this place,
 * so the daily song gets the same gold, glass and quiet motion as everything else.
 */
export function TrackPlayer({ src, label }: TrackPlayerProps) {
  const { t } = useApp();
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // A new day means a new song: reset when the source changes.
  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setFailed(false);
  }, [src]);

  const toggle = async () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      setBusy(true);
      try {
        await el.play();
        setPlaying(true);
        setFailed(false);
      } catch (err) {
        // A browser refusing to start without a real tap is not a broken song.
        if ((err as DOMException)?.name !== 'NotAllowedError') setFailed(true);
      } finally {
        setBusy(false);
      }
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div className="tp">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setTime(0);
        }}
        onError={() => setFailed(true)}
        onCanPlay={() => setFailed(false)}
      />
      <button
        type="button"
        className="tp-btn"
        onClick={toggle}
        aria-label={`${playing ? t.smPause : t.smPlay}: ${label}`}
        aria-pressed={playing}
      >
        {busy ? <span className="tp-spin" aria-hidden="true" /> : playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </button>

      <div className="tp-track">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.5}
          value={time}
          aria-label={t.smSeek}
          style={{ '--fill': `${pct}%` } as React.CSSProperties}
          onChange={(e) => {
            const el = ref.current;
            const next = Number(e.target.value);
            if (el && Number.isFinite(next)) el.currentTime = next;
            setTime(next);
          }}
        />
        <div className="tp-times">
          <span>{clock(time)}</span>
          <span>{duration > 0 ? clock(duration) : '--:--'}</span>
        </div>
      </div>

      {failed && <p className="tp-err" role="alert">{t.smTrackErr}</p>}
    </div>
  );
}
