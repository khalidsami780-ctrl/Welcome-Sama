import { Fragment, useRef } from 'react';
import type { ExperienceId, Mood, SceneId } from '../types';
import { FIRST_CHAPTER_TWO_SCENE, ROMAN, SCENE_IDS } from '../story/chapters';
import { useApp } from '../app/context';
import { triggerBreeze } from '../app/bus';
import { soundscape } from '../utils/audio';
import {
  BouquetIcon, BreezeIcon, RoseIcon, CodeIcon, GlobeIcon, HeadphonesIcon, InfoIcon, MenuIcon, MusicIcon, MuteIcon, SoundIcon,
} from './Icons';

interface HeaderProps {
  scene: SceneId;
  onScene: (s: SceneId) => void;
  onMenu: () => void;
  onExperience: (x: ExperienceId) => void;
  onAbout: () => void;
}

const MOODS: Mood[] = ['velvet', 'golden', 'midnight'];
const SCENES = SCENE_IDS;

export function BrandMark() {
  return (
    <svg className="mark" width="26" height="30" viewBox="0 0 26 30" aria-hidden="true" focusable="false">
      <path d="M2 28V13a11 11 0 0122 0v15z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="13" cy="14" r="3.4" fill="#d62845" />
      <circle cx="13" cy="14" r="1.2" fill="#2a0711" />
    </svg>
  );
}

export function Header({ scene, onScene, onMenu, onExperience, onAbout }: HeaderProps) {
  const { t, lang, setLang, mood, setMood, soundOn, toggleSound, discover } = useApp();
  const knocks = useRef<number[]>([]);

  const onBrand = () => {
    const now = Date.now();
    knocks.current = [...knocks.current.filter((n) => now - n < 1600), now];
    if (knocks.current.length >= 3) discover('knock');
    onScene(1);
  };

  const cycleMood = () => setMood(MOODS[(MOODS.indexOf(mood) + 1) % MOODS.length]);
  const moodName = { velvet: t.moodVelvet, golden: t.moodGolden, midnight: t.moodMidnight }[mood];
  const sceneTitle = (s: SceneId) => t[`s${s}` as 's1'];

  return (
    <header className="hdr">
      <button className="brand" onClick={onBrand} aria-label={`${t.brand}: ${t.s1}`}>
        <BrandMark />
        <span className="brand-text">{t.brand}</span>
      </button>

      {/* Desktop / tablet navigation (>= 960px) */}
      <nav className="hdr-chapters" aria-label={t.mainNav}>
        {SCENES.map((s) => (
          <Fragment key={s}>
            {s === FIRST_CHAPTER_TWO_SCENE && <span className="chap-sep" aria-hidden="true" />}
            <button
              className="chap"
              aria-current={scene === s ? 'step' : undefined}
              onClick={() => onScene(s)}
              title={sceneTitle(s)}
            >
              <span className="chap-no">{ROMAN[s - 1]}</span>
              <span className="chap-name">{sceneTitle(s)}</span>
            </button>
          </Fragment>
        ))}
      </nav>

      <div className="hdr-tools">
        <button className="tool tool-sama" onClick={() => onExperience('samaMood')} title={t.xSamaMood} aria-label={t.xSamaMood}>
          <HeadphonesIcon size={18} />
          <span className="tool-name">{t.xSamaMood}</span>
        </button>
        <button className="tool" onClick={() => onExperience('music')} title={t.xMusic} aria-label={t.xMusic}>
          <MusicIcon size={18} />
          <span className="tool-name">{t.xMusic}</span>
        </button>
        <button className="tool" onClick={() => onExperience('bouquet')} title={t.xBouquet} aria-label={t.xBouquet}>
          <BouquetIcon size={18} />
          <span className="tool-name">{t.xBouquet}</span>
        </button>
        <button className="tool" onClick={() => onExperience('petals')} title={t.xPetals} aria-label={t.xPetals}>
          <RoseIcon size={18} />
          <span className="tool-name">{t.xPetals}</span>
        </button>
        <button className="tool" onClick={() => onExperience('hearts')} title={t.xHearts} aria-label={t.xHearts}>
          <CodeIcon size={18} />
          <span className="tool-name">{t.xHearts}</span>
        </button>
        <span className="tool-sep" aria-hidden="true" />
        <button className="icon-btn sm" onClick={cycleMood} title={`${t.atmosphere}: ${moodName}`} aria-label={`${t.atmosphere}: ${moodName}`}>
          <span className={`mood-dot mood-${mood}`} />
        </button>
        <button
          className="icon-btn sm"
          onClick={() => {
            soundscape.playPetalBreeze();
            triggerBreeze();
          }}
          title={t.breeze}
          aria-label={t.breeze}
        >
          <BreezeIcon size={17} />
        </button>
        <button className="icon-btn sm" onClick={toggleSound} aria-pressed={soundOn} title={t.sound} aria-label={t.sound}>
          {soundOn ? <SoundIcon size={17} /> : <MuteIcon size={17} />}
        </button>
        <button className="icon-btn sm" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} title={t.language} aria-label={`${t.language}: ${t.langTarget}`}>
          <GlobeIcon size={17} />
        </button>
        <button className="icon-btn sm" onClick={onAbout} title={t.about} aria-label={t.about}>
          <InfoIcon size={17} />
        </button>
      </div>

      {/* Phone navigation (< 960px): identity, a sound control only while sound is on, one menu button */}
      <div className="hdr-mobile">
        {soundOn && (
          <button className="icon-btn" onClick={toggleSound} aria-pressed="true" aria-label={`${t.sound}: ${t.soundOn}`}>
            <span className="eq" aria-hidden="true"><i /><i /><i /></span>
          </button>
        )}
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label={t.menu} aria-haspopup="dialog">
          <MenuIcon size={22} />
        </button>
      </div>
    </header>
  );
}

export function ChapterDots({ scene, onScene }: { scene: SceneId; onScene: (s: SceneId) => void }) {
  const { t } = useApp();
  return (
    <nav className="dots" aria-label={t.chapters}>
      {SCENES.map((s) => (
        <button
          key={s}
          className="dot"
          data-chapter={s >= FIRST_CHAPTER_TWO_SCENE ? 2 : 1}
          aria-current={scene === s ? 'step' : undefined}
          aria-label={`${ROMAN[s - 1]}. ${t[`s${s}` as 's1']}`}
          onClick={() => onScene(s)}
        >
          <i />
        </button>
      ))}
    </nav>
  );
}
