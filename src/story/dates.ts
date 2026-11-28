import type { Language } from '../types';
import type { Ymd } from './story.config';

const DAY = 86_400_000;
const utc = (d: Ymd) => Date.UTC(d.year, d.month - 1, d.day);
const sameYmd = (a: Ymd, b: Ymd) => a.year === b.year && a.month === b.month && a.day === b.day;

/** Current local calendar date (never drifts to UTC day around midnight). */
export function todayYmd(now: Date = new Date()): Ymd {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

/** Whole calendar days from a to b (DST-safe: works on UTC midnights). */
export function daysBetween(a: Ymd, b: Ymd): number {
  return Math.round((utc(b) - utc(a)) / DAY);
}

export function addDays(d: Ymd, n: number): Ymd {
  const x = new Date(utc(d) + n * DAY);
  return { year: x.getUTCFullYear(), month: x.getUTCMonth() + 1, day: x.getUTCDate() };
}

/** Same day-of-month, n months later (clamped for short months). */
export function addMonths(d: Ymd, n: number): Ymd {
  const total = d.year * 12 + (d.month - 1) + n;
  const year = Math.floor(total / 12);
  const month = (((total % 12) + 12) % 12) + 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { year, month, day: Math.min(d.day, last) };
}

export const formatDm = (d: Ymd) => `${d.day}/${d.month}`;

export function weekdayName(d: Ymd, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(utc(d)),
  );
}

export type MilestoneKey = 'next17' | 'd100' | 'm6' | 'y1';
export interface Milestone {
  key: MilestoneKey;
  date: Ymd;
  daysLeft: number;
}

/** Upcoming dates computed from the anchor. Nothing here is invented. */
export function upcomingMilestones(anchor: Ymd, today: Ymd): Milestone[] {
  const list: Milestone[] = [];
  const rest: [MilestoneKey, Ymd][] = [
    ['d100', addDays(anchor, 100)],
    ['m6', addMonths(anchor, 6)],
    ['y1', addMonths(anchor, 12)],
  ];
  for (const [key, date] of rest) {
    const daysLeft = daysBetween(today, date);
    if (daysLeft >= 0) list.push({ key, date, daysLeft });
  }

  let next = { year: today.year, month: today.month, day: anchor.day };
  if (daysBetween(today, next) < 0) next = addMonths(next, 1);
  // If the monthly 17th coincides with a major milestone (e.g. 6 months / 1 year), avoid duplicate dates.
  while (list.some((m) => sameYmd(m.date, next))) {
    next = addMonths(next, 1);
  }
  list.push({ key: 'next17', date: next, daysLeft: daysBetween(today, next) });

  return list.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 3);
}
