import { useState } from 'react';
import { useApp } from '../../app/context';
import { fmt } from '../../i18n/copy';
import { dailyGift } from '../../data/daily';
import { Overlay } from '../Overlay';
import { Rose } from '../Rose';
import { CloseIcon, HeadphonesIcon } from '../Icons';

interface RoseOfDayProps {
  onClose: () => void;
  /** Opens the listening room straight on the song of the day. */
  onOpenMood: (trackId: string) => void;
}

export default function RoseOfDay({ onClose, onOpenMood }: RoseOfDayProps) {
  const { t, lang, isAr } = useApp();
  const [gift] = useState(dailyGift);
  const { rose, note, song } = gift;

  const today = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <Overlay variant="screen" label={t.xDaily} onClose={onClose} className="daily-overlay">
      <div className="xview daily">
        <header className="xhdr">
          <h2 className="xtitle">{t.xDaily}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.close}>
            <CloseIcon size={20} />
          </button>
        </header>
        <p className="xintro muted">{t.dlIntro}</p>
        <p className="daily-date">{fmt(t.dlToday, { date: today })}</p>

        <div className="daily-grid">
          <article className="daily-rose">
            <div className="daily-rose-art">
              <Rose tint={rose.tint} size="100%" />
            </div>
            <p className="daily-kicker">{t.dlRoseLabel}</p>
            <h3 className="daily-name" dir="auto">{isAr ? rose.nameAr : rose.nameEn}</h3>
            <p className="daily-verse" dir="auto">{isAr ? rose.verseAr : rose.verseEn}</p>
            <dl className="daily-facts">
              <div>
                <dt>{t.scent}</dt>
                <dd dir="auto">{isAr ? rose.scentAr : rose.scentEn}</dd>
              </div>
            </dl>
          </article>

          <div className="daily-side">
            <article className="daily-note">
              <p className="daily-kicker">{t.dlNoteLabel}</p>
              <p className="daily-note-text" dir="auto">{lang === 'ar' ? note.ar : note.en}</p>
              <p className="daily-note-sign">{t.pjSign}</p>
            </article>

            <article className="daily-song">
              <p className="daily-kicker">{t.dlSongLabel}</p>
              {song ? (
                <>
                  <p className="daily-song-title" dir="auto">{isAr ? song.titleAr : song.titleEn}</p>
                  <button className="btn btn-sm" onClick={() => onOpenMood(song.id)}>
                    <HeadphonesIcon size={16} />
                    {t.dlSongPlay}
                  </button>
                </>
              ) : (
                <p className="muted">{t.dlSongNone}</p>
              )}
            </article>

            <p className="muted foot">{t.dlTomorrow}</p>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
