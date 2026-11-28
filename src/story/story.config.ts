/**
 * THE ONE FILE FOR PERSONAL STORY DETAILS.
 *
 * Confirmed dates:
 * - November 4, 2026: The original Chapter One gift was created and given to Sama.
 * - November 17, 2026: Chapter Two began.
 *
 * Nothing is invented: if an optional field is empty, the UI section is hidden.
 */
export interface Ymd {
  year: number;
  month: number;
  day: number;
}

export interface FramePhoto {
  /** Put the file in /public/story/ and use '/story/name.jpg' */
  src: string;
  captionAr: string;
  captionEn: string;
}

export const STORY = {
  /** November 17, 2026 — Chapter Two began (confirmed). */
  anchor: { year: 2026, month: 11, day: 17 } as Ymd,

  /** November 4, 2026 — Chapter One was written and given to Sama (confirmed). */
  firstVersion: { year: 2026, month: 11, day: 4 } as Ymd,

  /**
   * OPTIONAL. A personal line about 17/11 in your own words.
   * Leave both empty and the "tap the date" interaction stays hidden.
   */
  secretLine: { ar: '', en: '' },

  /**
   * OPTIONAL. Real photos only. Leave the list empty and the frames strip is hidden.
   * Example: { src: '/story/one.jpg', captionAr: 'الكابشن', captionEn: 'Caption' }
   */
  photos: [] as FramePhoto[],
};
