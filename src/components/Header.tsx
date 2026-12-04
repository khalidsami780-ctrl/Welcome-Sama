import { Fragment, useRef } from 'react';
import type { ExperienceId, SceneId } from '../types';
import { FIRST_CHAPTER_TWO_SCENE, ROMAN, SCENE_IDS } from '../story/chapters';
import { useApp } from '../app/context';
import { HeadphonesIcon, MenuIcon } from './Icons';

interface HeaderProps {
  scene: SceneId;
  onScene: (s: SceneId) => void;
  onMenu: () => void;
  onExperience: (x: ExperienceId) => void;
}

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

export function Header({ scene, onScene, onMenu, onExperience }: HeaderProps) {
  const { t, discover } = useApp();
  const knocks = useRef<number[]>([]);

  const onBrand = () => {
    const now = Date.now();
    knocks.current = [...knocks.current.filter((n) => now - n < 1600), now];
    if (knocks.current.length >= 3) discover('knock');
    onScene(1);
  };

  const sceneTitle = (s: SceneId) => t[`s${s}` as 's1'];

  return (
    <header className="hdr">
      <button className="brand" onClick={onBrand} aria-label={`${t.brand}: ${t.s1}`}>
        <BrandMark />
        <span className="brand-text">{t.brand}</span>
      </button>

      {/* Desktop / tablet: the chapters as roman numerals, the current one named. */}
      <nav className="hdr-chapters" aria-label={t.mainNav}>
        {SCENES.map((s) => (
          <Fragment key={s}>
            {s === FIRST_CHAPTER_TWO_SCENE && <span className="chap-sep" aria-hidden="true" />}
            <button
              className="chap"
              aria-current={scene === s ? 'step' : undefined}
              onClick={() => onScene(s)}
              aria-label={`${ROMAN[s - 1]}. ${sceneTitle(s)}`}
              title={sceneTitle(s)}
            >
              <span className="chap-no">{ROMAN[s - 1]}</span>
              <span className="chap-name">{sceneTitle(s)}</span>
            </button>
          </Fragment>
        ))}
      </nav>

      {/* One extra worth a shortcut; everything else lives in the menu. */}
      <div className="hdr-tools">
        <button className="tool tool-sama" onClick={() => onExperience('samaMood')} title={t.xSamaMood} aria-label={t.xSamaMood}>
          <HeadphonesIcon size={18} />
          <span className="tool-name">{t.xSamaMood}</span>
        </button>
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label={t.menu} aria-haspopup="dialog">
          <MenuIcon size={22} />
        </button>
      </div>

      {/* Phone: identity and one menu button */}
      <div className="hdr-mobile">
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
