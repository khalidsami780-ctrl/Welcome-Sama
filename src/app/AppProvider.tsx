import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { DiscoveryId, Language, Mood } from '../types';
import { getCopy } from '../i18n/copy';
import { soundscape } from '../utils/audio';
import { onStopAmbient } from './bus';
import { AppContext, DISCOVERY_IDS } from './context';
import type { AppState } from './context';
import { readStore, writeStore } from './storage';

const isMood = (v: string | null): v is Mood => v === 'velvet' || v === 'golden' || v === 'midnight';

function initialLang(): Language {
  const saved = readStore('trr:lang');
  if (saved === 'en' || saved === 'ar') return saved;
  return 'ar';
}

function initialFound(): Set<DiscoveryId> {
  const raw = readStore('trr:found');
  if (!raw) return new Set();
  return new Set(raw.split(',').filter((x): x is DiscoveryId => (DISCOVERY_IDS as string[]).includes(x)));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(initialLang);
  const [mood, setMoodState] = useState<Mood>(() => {
    const saved = readStore('trr:mood');
    return isMood(saved) ? saved : 'velvet';
  });
  const [soundOn, setSoundOn] = useState(false);
  const [found, setFound] = useState<Set<DiscoveryId>>(initialFound);
  const [toast, setToast] = useState<AppState['toast']>(null);
  const foundRef = useRef(found);
  const toastSeq = useRef(0);
  const t = getCopy(lang);

  useEffect(() => {
    foundRef.current = found;
  }, [found]);

  // Keep <html> in sync so RTL semantics, fonts and screen readers are correct.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar' ? 'الغرفة الحمراء — حاجة صغيرة لسما' : 'THE RED ROOM — a small interactive gift for Sama';
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.mood = mood;
  }, [mood]);

  useEffect(() => {
    return onStopAmbient(() => {
      soundscape.muteAmbient();
      setSoundOn(false);
    });
  }, []);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    writeStore('trr:lang', l);
  }, []);

  const setMood = useCallback((m: Mood) => {
    setMoodState(m);
    writeStore('trr:mood', m);
  }, []);

  const toggleSound = useCallback(() => {
    void soundscape.toggleSound().then(setSoundOn);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const discover = useCallback(
    (id: DiscoveryId) => {
      if (foundRef.current.has(id)) return;
      const next = new Set(foundRef.current);
      next.add(id);
      foundRef.current = next;
      setFound(next);
      writeStore('trr:found', [...next].join(','));
      const key = `d${id[0].toUpperCase()}${id.slice(1)}` as keyof typeof t;
      const text = String(t[key] ?? '');
      toastSeq.current += 1;
      setToast({ id: toastSeq.current, text });
      soundscape.playBloomChime();
    },
    [t],
  );

  const value = useMemo<AppState>(
    () => ({
      lang,
      isAr: lang === 'ar',
      t,
      setLang,
      mood,
      setMood,
      soundOn,
      toggleSound,
      found,
      discover,
      toast,
      dismissToast,
    }),
    [lang, t, setLang, mood, setMood, soundOn, toggleSound, found, discover, toast, dismissToast],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
