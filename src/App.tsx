import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { ExperienceId, SceneId } from './types';
import { useApp } from './app/context';
import { useOverlays } from './app/overlayStore';
import { Atmosphere } from './components/Atmosphere';
import { ChapterDots, Header } from './components/Header';
import { AboutDialog, MenuSheet } from './components/MenuSheet';
import { Toast } from './components/Toast';
import SceneInvitation from './components/scenes/SceneInvitation';
import { LAST_SCENE, chapterOf } from './story/chapters';

// Everything after the first screen is split into its own chunk and loaded on demand.
const SceneBloom = lazy(() => import('./components/scenes/SceneBloom'));
const SceneGarden = lazy(() => import('./components/scenes/SceneGarden'));
const SceneLetter = lazy(() => import('./components/scenes/SceneLetter'));
const SceneFinale = lazy(() => import('./components/scenes/SceneFinale'));
const SceneDate = lazy(() => import('./components/scenes/SceneDate'));
const SceneNext = lazy(() => import('./components/scenes/SceneNext'));
const ChapterGate = lazy(() => import('./components/ChapterGate').then((m) => ({ default: m.ChapterGate })));
const MusicCorner = lazy(() => import('./components/experiences/MusicCorner'));
const SamaMood = lazy(() => import('./components/experiences/SamaMood'));
const HeartsExperiment = lazy(() => import('./components/experiences/HeartsExperiment'));
const BouquetStudio = lazy(() => import('./components/experiences/BouquetStudio'));
const PetalJar = lazy(() => import('./components/experiences/PetalJar'));
const Keepsake = lazy(() => import('./components/experiences/Keepsake'));
const RoseOfDay = lazy(() => import('./components/experiences/RoseOfDay'));
const RoseGame = lazy(() => import('./components/experiences/RoseGame'));

type Panel = ExperienceId | 'keepsake' | null;

function Loading() {
  return (
    <div className="scene" aria-busy="true">
      <span className="loader" />
    </div>
  );
}

export function App() {
  const { t, isAr, mood, setLang, toggleSound } = useApp();
  const [scene, setScene] = useState<SceneId>(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [gate, setGate] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [moodTrack, setMoodTrack] = useState<string | undefined>(undefined);
  const stageRef = useRef<HTMLElement>(null);
  const overlays = useOverlays();
  const covered = overlays.length > 0;
  const opaque = overlays.some((o) => o.opaque);

  const go = useCallback((s: SceneId) => {
    setMenuOpen(false);
    setScene(s);
    stageRef.current?.scrollTo({ top: 0 });
  }, []);

  const finishGate = useCallback(() => {
    setGate(false);
    go(6);
  }, [go]);

  // Chapter Two gets its own lighting (see styles/chapter2.css)
  useEffect(() => {
    document.documentElement.dataset.chapter = String(chapterOf(scene));
  }, [scene]);

  const openPanel = useCallback((p: Panel) => {
    setMenuOpen(false);
    setAboutOpen(false);
    if (p === 'samaMood') setMoodTrack(undefined);
    setPanel(p);
  }, []);

  /** Opens the listening room straight on one song (the song of the day). */
  const openMoodTrack = useCallback((trackId: string) => {
    setMoodTrack(trackId);
    setPanel('samaMood');
  }, []);

  // Keyboard shortcuts: only while the main scene is interactive (never inside an overlay or a form control)
  useEffect(() => {
    if (covered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable) return;
      const next = isAr ? 'ArrowLeft' : 'ArrowRight';
      const prev = isAr ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === next) setScene((s) => (s < LAST_SCENE ? ((s + 1) as SceneId) : s));
      else if (e.key === prev) setScene((s) => (s > 1 ? ((s - 1) as SceneId) : s));
      else if (e.key === 'm' || e.key === 'M') toggleSound();
      else if (e.key === 'l' || e.key === 'L') setLang(isAr ? 'en' : 'ar');
      else if (e.key === 'u' || e.key === 'U') setPanel('music');
      else if (e.key === 's' || e.key === 'S') setPanel('samaMood');
      else if (e.key === 'h' || e.key === 'H') setPanel('hearts');
      else if (e.key === 'b' || e.key === 'B') setPanel('bouquet');
      else if (e.key === 'p' || e.key === 'P') setPanel('petals');
      else if (e.key === 'd' || e.key === 'D') setPanel('daily');
      else if (e.key === 'g' || e.key === 'G') setPanel('game');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [covered, isAr, setLang, toggleSound]);

  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Atmosphere mood={mood} paused={opaque} boost={scene === 5 ? 1.4 : scene >= 6 ? 0.7 : 1} />

      {/* While any overlay is open the whole shell is inert: no focus, no taps, no scrolling, no leakage. */}
      <div className="shell" inert={covered}>
        <Header scene={scene} onScene={go} onMenu={() => setMenuOpen(true)} onExperience={openPanel} onAbout={() => setAboutOpen(true)} />
        <main id="main" ref={stageRef} className="stage" tabIndex={-1}>
          <Suspense fallback={<Loading />}>
            <div key={scene} className="scene-host">
              {scene === 1 && <SceneInvitation onEnter={() => go(2)} />}
              {scene === 2 && <SceneBloom onNext={() => go(3)} />}
              {scene === 3 && <SceneGarden onNext={() => go(4)} />}
              {scene === 4 && <SceneLetter onNext={() => go(5)} onMusic={() => openPanel('music')} />}
              {scene === 5 && <SceneFinale onKeepsake={() => openPanel('keepsake')} onBouquet={() => openPanel('bouquet')} onReplay={() => go(1)} onNext={() => setGate(true)} />}
              {scene === 6 && <SceneDate onNext={() => go(7)} />}
              {scene === 7 && (
                <SceneNext onReplay={() => go(1)} onSamaMood={() => openPanel('samaMood')} onDaily={() => openPanel('daily')} />
              )}
            </div>
          </Suspense>
        </main>
        <ChapterDots scene={scene} onScene={go} />
      </div>

      {menuOpen && (
        <MenuSheet scene={scene} onScene={go} onExperience={openPanel} onAbout={() => { setMenuOpen(false); setAboutOpen(true); }} onClose={() => setMenuOpen(false)} />
      )}
      {gate && (
        <Suspense fallback={null}>
          <ChapterGate onDone={finishGate} />
        </Suspense>
      )}
      {aboutOpen && <AboutDialog onClose={() => setAboutOpen(false)} />}

      <Suspense fallback={null}>
        {panel === 'samaMood' && <SamaMood initialTrackId={moodTrack} onClose={() => setPanel(null)} />}
        {panel === 'daily' && <RoseOfDay onClose={() => setPanel(null)} onOpenMood={openMoodTrack} />}
        {panel === 'game' && <RoseGame onClose={() => setPanel(null)} />}
        {panel === 'music' && <MusicCorner onClose={() => setPanel(null)} />}
        {panel === 'hearts' && <HeartsExperiment onClose={() => setPanel(null)} />}
        {panel === 'bouquet' && <BouquetStudio onClose={() => setPanel(null)} />}
        {panel === 'petals' && <PetalJar onClose={() => setPanel(null)} />}
        {panel === 'keepsake' && <Keepsake onClose={() => setPanel(null)} />}
      </Suspense>
      <Toast />
    </>
  );
}

export default App;
