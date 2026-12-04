import { useState } from 'react';
import type { FormEvent } from 'react';
import { readStore, writeStore } from '../../app/storage';
import { useApp } from '../../app/context';
import { fmt } from '../../i18n/copy';
import { STORY } from '../../story/story.config';
import { downloadCanvas, loadPostcardFonts } from '../../graphics/postcard';
import { drawPagesPoster } from '../../graphics/poster';
import { dailyGift } from '../../data/daily';
import { Rose } from '../Rose';
import { ArrowIcon, CloseIcon, DownloadIcon, ExternalIcon, HeadphonesIcon, PlusIcon, RestartIcon } from '../Icons';

type Kind = 'place' | 'song' | 'try' | 'free';
interface Entry {
  id: string;
  kind: Kind;
  text: string;
}

const KEY = 'trr:pages';
const KINDS: Kind[] = ['place', 'song', 'try', 'free'];

function load(): Entry[] {
  try {
    const raw = readStore(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is Entry => !!e && typeof e.id === 'string' && typeof e.text === 'string' && KINDS.includes(e.kind),
    );
  } catch {
    return [];
  }
}

interface SceneNextProps {
  onReplay: () => void;
  onSamaMood: () => void;
  onDaily: () => void;
}

export default function SceneNext({ onReplay, onSamaMood, onDaily }: SceneNextProps) {
  const { t, isAr } = useApp();
  const [daily] = useState(dailyGift);
  const [entries, setEntries] = useState<Entry[]>(load);
  const [kind, setKind] = useState<Kind>('place');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  // How long she has been in the room, counted from the moment the page opened.
  const [stay] = useState(() => Math.floor((Date.now() - performance.timeOrigin) / 60000));

  const label: Record<Kind, string> = { place: t.nxPlace, song: t.nxSong, try: t.nxTry, free: t.nxFree };
  const placeholder: Record<Kind, string> = { place: t.nxPhPlace, song: t.nxPhSong, try: t.nxPhTry, free: t.nxPhFree };

  const commit = (next: Entry[]) => {
    setEntries(next);
    writeStore(KEY, JSON.stringify(next));
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    commit([...entries, { id: `${Date.now().toString(36)}${entries.length}`, kind, text: v }].slice(-30));
    setText('');
  };

  const poster = async () => {
    setBusy(true);
    try {
      await loadPostcardFonts();
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 1350;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      drawPagesPoster(
        ctx,
        {
          brand: t.brand,
          title: t.nxPosterTitle,
          date: `${STORY.anchor.day} / ${STORY.anchor.month}`,
          footer: t.nxEnd,
          entries: entries.map((e) => ({ label: label[e.kind], text: e.text })),
        },
        1080,
      );
      downloadCanvas(c, 'the-next-pages.png');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="scene next" aria-labelledby="next-title">
      <header className="scene-head">
        <p className="eyebrow">{t.nxEyebrow}</p>
        <h2 id="next-title" className="title">{t.s7}</h2>
        <p className="lead">{t.nxIntro}</p>
      </header>

      <form className="pages-form" onSubmit={add}>
        <div className="field">
          <span className="field-label" id="nx-kinds">{t.nxKinds}</span>
          <div className="seg" role="radiogroup" aria-labelledby="nx-kinds">
            {KINDS.map((k) => (
              <button type="button" key={k} role="radio" aria-checked={kind === k} className="seg-btn" onClick={() => setKind(k)}>
                {label[k]}
              </button>
            ))}
          </div>
        </div>
        <div className="wish-row">
          <label className="sr-only" htmlFor="nx-text">{label[kind]}</label>
          <input
            id="nx-text"
            className="input"
            maxLength={70}
            value={text}
            dir="auto"
            placeholder={placeholder[kind]}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn btn-sm" type="submit" disabled={!text.trim()} aria-label={t.nxAdd}>
            <PlusIcon size={18} />
            <span className="hide-sm">{t.nxAdd}</span>
          </button>
        </div>
      </form>

      {entries.length === 0 ? (
        <p className="pages-empty">{t.nxEmpty}</p>
      ) : (
        <ul className="pages" aria-label={t.s7}>
          {entries.map((e) => (
            <li key={e.id} className="page-line">
              <span className="page-kind">{label[e.kind]}</span>
              <span className="page-text" dir="auto">{e.text}</span>
              {e.kind === 'song' && (
                <a
                  className="icon-btn"
                  href={`https://open.spotify.com/search/${encodeURIComponent(e.text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.nxSpotify}: ${e.text}`}
                  title={t.nxSpotify}
                >
                  <ExternalIcon size={17} />
                </a>
              )}
              <button className="icon-btn" onClick={() => commit(entries.filter((x) => x.id !== e.id))} aria-label={`${t.nxRemove}: ${e.text}`}>
                <CloseIcon size={17} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button className="daily-strip" onClick={onDaily}>
        <span className="daily-strip-rose" aria-hidden="true">
          <Rose tint={daily.rose.tint} size="100%" bloom={1} sepals={false} />
        </span>
        <span className="daily-strip-main">
          <span className="daily-strip-kicker">{t.xDaily}</span>
          <span className="daily-strip-name" dir="auto">{isAr ? daily.rose.nameAr : daily.rose.nameEn}</span>
          <span className="daily-strip-note" dir="auto">{isAr ? daily.note.ar : daily.note.en}</span>
        </span>
        <ArrowIcon size={18} />
      </button>

      <div className="row-actions">
        <button className="btn" onClick={poster} disabled={entries.length === 0 || busy}>
          <DownloadIcon size={18} />
          {busy ? t.nxRendering : t.nxPoster}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onSamaMood}>
          <HeadphonesIcon size={16} />
          {t.xSamaMood}
        </button>
      </div>
      <p className="muted foot" role="status">
        {entries.length > 0 ? `${fmt(t.nxCount, { n: entries.length })} · ` : ''}
        {t.nxSaved}
      </p>

      {stay >= 1 && <p className="stay-line">{fmt(t.nxStay, { n: stay })}</p>}

      <p className="next-end">{t.nxEnd}</p>
      <button className="text-btn" onClick={onReplay}>
        <RestartIcon size={16} />
        {t.finReplay}
      </button>
    </section>
  );
}
