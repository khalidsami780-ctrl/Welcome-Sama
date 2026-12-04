/**
 * The song of the day: official Spotify tracks by Amr Diab and Elissa.
 * Playback is Spotify's own embed, so nothing is re-hosted and no account is needed.
 * Every entry below was checked against Spotify's own track data (title + artist) before being added.
 */
export interface DailySong {
  /** Spotify track id, from the track's own page. */
  id: string;
  titleAr: string;
  titleEn: string;
  artistAr: string;
  artistEn: string;
}

const AMR = { artistAr: 'عمرو دياب', artistEn: 'Amr Diab' } as const;
const ELISSA = { artistAr: 'إليسا', artistEn: 'Elissa' } as const;

/**
 * A hand-ordered mix of both artists, so two days in a row never land on the same artist
 * and the cycle through all of them takes twelve days.
 */
export const DAILY_SONGS: readonly DailySong[] = [
  { id: '7zuOKVHk51X4lGch5yxJSK', titleAr: 'فهمت عنيك', titleEn: 'We Fehemt Einak', ...AMR },
  { id: '6ky79FQdfwsEiOVyUcPQRr', titleAr: 'كل يوم في عمري', titleEn: 'Kol Youm Fi Omry', ...ELISSA },
  { id: '6TYFcqqQVQPb3YsgfRhvqs', titleAr: 'تملي معاك', titleEn: 'Tamally Maak', ...AMR },
  { id: '6wE5bUgyErJTzGBqqbjdGo', titleAr: 'عايشالك', titleEn: 'Aayshalak', ...ELISSA },
  { id: '3ZTuYuaV1fhdNnuIBuzTYy', titleAr: 'نور العين', titleEn: 'Nour El Ein', ...AMR },
  { id: '2VHp98YYcFKrAy09IaiXN2', titleAr: 'أجمل إحساس', titleEn: 'Ajmal Ihssas', ...ELISSA },
  { id: '4xjuBQBnXifS3554AAVtop', titleAr: 'خليك معايا', titleEn: 'Khalik Maaya', ...AMR },
  { id: '571ElrlNtK4djFptlFgtU3', titleAr: 'بدي دوب', titleEn: 'Baddi Doub', ...ELISSA },
  { id: '0wPBphPfMS99QsGjmbTSyL', titleAr: 'يوم ما اتقابلنا', titleEn: 'Youm Matabelna', ...AMR },
  { id: '7tdC2FVEUdSXZdWneDJP5W', titleAr: 'أيامي بيك', titleEn: 'Ayyami Beek', ...ELISSA },
  { id: '1CCOnf3bfkDZt8PoZb0ivo', titleAr: 'بحبه', titleEn: 'Bahebo', ...AMR },
  { id: '1VLOZmKRWbsZ00VC6YhHxo', titleAr: 'مكتوبه ليك', titleEn: 'Maktooba Leek', ...ELISSA },
];

/** Steps through the list by calendar day, so tomorrow is always a different song. */
export function dailySong(day: number): DailySong {
  const total = DAILY_SONGS.length;
  const i = ((day % total) + total) % total;
  return DAILY_SONGS[i];
}

export function spotifyTrackUrl(id: string): string {
  return `https://open.spotify.com/track/${id}`;
}

export function spotifyEmbedUrl(id: string): string {
  return `https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0`;
}
