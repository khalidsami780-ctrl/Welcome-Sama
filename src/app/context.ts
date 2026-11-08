import { createContext, useContext } from 'react';
import type { DiscoveryId, Language, Mood } from '../types';
import { getCopy } from '../i18n/copy';

export const DISCOVERY_IDS: DiscoveryId[] = ['dew', 'ladybug', 'seventh', 'sayed', 'knock', 'vinyl'];

export interface AppState {
  lang: Language;
  isAr: boolean;
  t: ReturnType<typeof getCopy>;
  setLang: (l: Language) => void;
  mood: Mood;
  setMood: (m: Mood) => void;
  soundOn: boolean;
  toggleSound: () => void;
  found: ReadonlySet<DiscoveryId>;
  /** Marks a hidden thing as found and shows a toast the first time. */
  discover: (id: DiscoveryId) => void;
  toast: { id: number; text: string } | null;
  dismissToast: () => void;
}

export const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
