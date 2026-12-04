/**
 * The song of the day.
 *
 * Every track here is audio the site already hosts and plays (the same files Sama's Mood uses),
 * so the player on this card is the room's own audio and works for a visitor with no accounts.
 * A Spotify link is offered next to it when the track exists there; it is never the player.
 */
export interface DailySong {
  titleAr: string;
  titleEn: string;
  artistAr: string;
  artistEn: string;
  /** Full-length audio hosted for this site. */
  audioUrl: string;
  /** Spotify track id, when the same song is on Spotify, for the "open in Spotify" link only. */
  spotifyId?: string;
}

export const DAILY_SONGS: readonly DailySong[] = [
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896406/08.We_Fehemt_Einak_l3c0qq.mp3',
    spotifyId: '7zuOKVHk51X4lGch5yxJSK',
    titleAr: 'فهمت عنيك',
    titleEn: 'We Fehemt Einak',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
  },
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795897127/Albumaty.Com.Elissa.Kol_Youm_Fi_Omry_fdl6up.mp3',
    spotifyId: '6ky79FQdfwsEiOVyUcPQRr',
    titleAr: 'كل يوم في عمري',
    titleEn: 'Kol Youm Fi Omry',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
  },
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1775829905/Amr_Diab_Youm_Matabelna_wup2ik.wav',
    spotifyId: '0wPBphPfMS99QsGjmbTSyL',
    titleAr: 'يوم ما اتقابلنا',
    titleEn: 'Youm Matabelna',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
  },
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896183/7abbib_3nyaa_lllxlq.mp3',
    titleAr: 'حبيب عنيا',
    titleEn: 'Habib Enya',
    artistAr: 'من مفضلات سما',
    artistEn: "From Sama's favorites",
  },
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1774620462/khalik-maaya_ngh3jm.m4a',
    spotifyId: '4xjuBQBnXifS3554AAVtop',
    titleAr: 'خليك معايا',
    titleEn: 'Khalik Maaya',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
  },
  {
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896981/02.We_Ramany_El_Shoa_geiqq9.mp3',
    titleAr: 'ورماني الشوق',
    titleEn: 'We Ramany El Shoa',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
  },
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
