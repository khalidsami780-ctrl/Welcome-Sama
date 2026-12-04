import type { RoseData } from '../types';
import { ROSES } from './roses';
import { PETAL_NOTES } from './petalNotes';
import { SAMA_COLLECTION, isTrackPlayable } from './samaCollection';
import type { PlayableSamaTrack } from './samaCollection';

/**
 * One small gift per calendar day: a rose, a note and a song.
 * Everything is picked from data that already exists in the room, and the pick
 * depends only on the local calendar date, so it stays the same all day and changes tomorrow.
 */

/** Whole days since the epoch for the local calendar date (never drifts to the UTC day). */
export function dayNumber(now: Date = new Date()): number {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
}

function pick<T>(list: readonly T[], n: number, step: number, offset: number): T | null {
  if (list.length === 0) return null;
  return list[(n * step + offset) % list.length];
}

/** The closing petal note stays the last one in the jar, so it is not used as a daily note. */
const DAILY_NOTES = PETAL_NOTES.slice(0, Math.max(1, PETAL_NOTES.length - 1));
const PLAYABLE_TRACKS: PlayableSamaTrack[] = SAMA_COLLECTION.filter(isTrackPlayable);

export interface DailyGift {
  day: number;
  rose: RoseData;
  note: { ar: string; en: string };
  song: PlayableSamaTrack | null;
}

export function dailyGift(now: Date = new Date()): DailyGift {
  const n = dayNumber(now);
  return {
    day: n,
    rose: pick(ROSES, n, 1, 0) ?? ROSES[0],
    note: pick(DAILY_NOTES, n, 7, 3) ?? PETAL_NOTES[0],
    song: pick(PLAYABLE_TRACKS, n, 11, 5),
  };
}
