import { Fragment, useRef } from 'react';
import type { ReactNode } from 'react';
import type { ExperienceId, Mood, SceneId } from '../types';
import { DISCOVERY_IDS, useApp } from '../app/context';
import { fmt } from '../i18n/copy';
import { FIRST_CHAPTER_TWO_SCENE, ROMAN, SCENE_IDS } from '../story/chapters';
import { STORY } from '../story/story.config';
import { formatDm } from '../story/dates';
import { triggerBreeze } from '../app/bus';
import { soundscape } from '../utils/audio';
import { Overlay } from './Overlay';
import {
  BouquetIcon, BreezeIcon, RoseIcon, CheckIcon, CloseIcon, CodeIcon, DiceIcon, GlobeIcon, HeadphonesIcon, InfoIcon, MusicIcon, MuteIcon, SoundIcon, SparkIcon,
} from './Icons';
import { BrandMark } from './Header';

interface MenuSheetProps {
  scene: SceneId;
  onScene: (s: SceneId) => void;
  onExperience: (x: ExperienceId) => void;
  onAbout: () => void;
  onClose: () => void;
}

const MOODS: Mood[] = ['velvet', 'golden', 'midnight'];

export function MenuSheet({ scene, onScene, onExperience, onAbout, onClose }: MenuSheetProps) {
  const { t, lang, setLang, mood, setMood, soundOn, toggleSound, found } = useApp();
  const closeRef = useRef<HTMLButtonElement>(null);
  const moodName: Record<Mood, string> = { velvet: t.moodVelvet, golden: t.moodGolden, midnight: t.moodMidnight };

  const extras: { id: ExperienceId; icon: ReactNode; name: string; desc: string }[] = [
    { id: 'samaMood', icon: <HeadphonesIcon size={22} />, name: t.xSamaMood, desc: t.xSamaMoodDesc },
    { id: 'music', icon: <MusicIcon size={22} />, name: t.xMusic, desc: t.xMusicDesc },
    { id: 'bouquet', icon: <BouquetIcon size={22} />, name: t.xBouquet, desc: t.xBouquetDesc },
    { id: 'petals', icon: <RoseIcon size={22} />, name: t.xPetals, desc: t.xPetalsDesc },
    { id: 'hearts', icon: <CodeIcon size={22} />, name: t.xHearts, desc: t.xHeartsDesc },
    { id: 'daily', icon: <SparkIcon size={22} />, name: t.xDaily, desc: t.xDailyDesc },
    { id: 'game', icon: <DiceIcon size={22} />, name: t.xGame, desc: t.xGameDesc },
  ];

  return (
    <Overlay variant="sheet" label={t.menu} onClose={onClose} initialFocus={closeRef}>
      <div className="sheet">
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-head">
          <span className="sheet-brand"><BrandMark />{t.brand}</span>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label={t.close}>
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="sheet-body">
          <section aria-labelledby="sh-ch">
            <h3 id="sh-ch" className="sheet-h">{t.chapters}</h3>
            <ul className="rows">
              {SCENE_IDS.map((s) => (
                <Fragment key={s}>
                  {(s === 1 || s === FIRST_CHAPTER_TWO_SCENE) && (
                    <li className="row-group" role="presentation">{s === 1 ? t.chapter1 : t.chapter2}</li>
                  )}
                  <li>
                    <button className="row" aria-current={scene === s ? 'step' : undefined} onClick={() => onScene(s)}>
                      <span className="row-no">{ROMAN[s - 1]}</span>
                      <span className="row-main">{t[`s${s}` as 's1']}</span>
                      {scene === s && <CheckIcon size={18} className="row-check" />}
                    </button>
                  </li>
                </Fragment>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sh-ex">
            <h3 id="sh-ex" className="sheet-h">{t.extras}</h3>
            <ul className="rows">
              {extras.map((x) => (
                <li key={x.id}>
                  <button className="row" onClick={() => onExperience(x.id)}>
                    <span className="row-ico">{x.icon}</span>
                    <span className="row-main">{x.name}<small>{x.desc}</small></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sh-at">
            <h3 id="sh-at" className="sheet-h">{t.atmosphere}</h3>
            <div className="chips" role="radiogroup" aria-label={t.atmosphere}>
              {MOODS.map((m) => (
                <button key={m} className="chip" role="radio" aria-checked={mood === m} onClick={() => setMood(m)}>
                  <span className={`mood-dot mood-${m}`} />
                  {moodName[m]}
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="sh-st">
            <h3 id="sh-st" className="sheet-h">{t.settings}</h3>
            <ul className="rows">
              <li>
                <button className="row" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
                  <span className="row-ico"><GlobeIcon size={20} /></span>
                  <span className="row-main">{t.language}</span>
                  <span className="row-val">{t.langTarget}</span>
                </button>
              </li>
              <li>
                <button className="row" role="switch" aria-checked={soundOn} onClick={toggleSound}>
                  <span className="row-ico">{soundOn ? <SoundIcon size={20} /> : <MuteIcon size={20} />}</span>
                  <span className="row-main">{t.sound}</span>
                  <span className="row-val">{soundOn ? t.soundOn : t.soundOff}</span>
                </button>
              </li>
              <li>
                <button
                  className="row"
                  onClick={() => {
                    soundscape.playPetalBreeze();
                    triggerBreeze();
                    onClose();
                  }}
                >
                  <span className="row-ico"><BreezeIcon size={20} /></span>
                  <span className="row-main">{t.breeze}</span>
                </button>
              </li>
              <li>
                <button className="row" onClick={onAbout}>
                  <span className="row-ico"><InfoIcon size={20} /></span>
                  <span className="row-main">{t.about}</span>
                </button>
              </li>
            </ul>
          </section>

          <p className="found" role="status">
            <span className="found-dots" aria-hidden="true">
              {DISCOVERY_IDS.map((d) => <i key={d} className={found.has(d) ? 'on' : ''} />)}
            </span>
            {t.discoveries} · {fmt(t.dTotal, { n: found.size, total: DISCOVERY_IDS.length })}
          </p>
        </div>
      </div>
    </Overlay>
  );
}

export function AboutDialog({ onClose }: { onClose: () => void }) {
  const { t } = useApp();
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <Overlay variant="card" label={t.about} onClose={onClose} initialFocus={ref}>
      <div className="card about">
        <BrandMark />
        <h2 className="title sm">{t.about}</h2>
        <p className="lead">{fmt(t.aboutText, { d: formatDm(STORY.firstVersion) })}</p>
        <button ref={ref} className="btn btn-ghost btn-sm" onClick={onClose}>{t.close}</button>
      </div>
    </Overlay>
  );
}
