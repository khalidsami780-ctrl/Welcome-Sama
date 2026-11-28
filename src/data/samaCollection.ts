export type AudioFormat = 'mp3' | 'wav' | 'm4a';
export type SamaCollectionCategory = 'sama-favorites' | 'khaled-picks';

export interface TrackArtwork {
  from: string;
  to: string;
  accent: string;
  glow: string;
}

export interface SamaTrack {
  id: string;
  category: SamaCollectionCategory;
  titleAr: string;
  titleEn: string;
  /** Included only when verified from the user prompt, filename, or audio file metadata. */
  artistAr?: string;
  artistEn?: string;
  /** Exact verbatim Cloudinary delivery URL, or null if not yet provided. */
  audioUrl: string | null;
  format?: AudioFormat;
  mimeType?: string;
  artwork: TrackArtwork;
}

export type PlayableSamaTrack = SamaTrack & { audioUrl: string };

export const MIME_BY_FORMAT: Record<AudioFormat, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
};

/** Decodes URL-encoded Cloudinary filenames (e.g. %D8%AD%D9%84%D9%81...) cleanly for inspection/labels. */
export function decodeTrackFilename(url: string): string {
  const raw = url.split('/').pop() ?? '';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function detectAudioFormat(url: string): AudioFormat {
  const clean = url.split('?')[0].split('#')[0];
  const ext = (clean.split('.').pop() ?? '').toLowerCase();
  if (ext === 'wav') return 'wav';
  if (ext === 'm4a' || ext === 'mp4') return 'm4a';
  return 'mp3';
}

export function isTrackPlayable(track: SamaTrack): track is PlayableSamaTrack {
  return typeof track.audioUrl === 'string' && track.audioUrl.trim().length > 0;
}

/**
 * Sama's independent music sanctuary — completely separate from the Chapter One Spotify integration.
 * To add or update a song: edit this array only. Paste exact Cloudinary delivery URLs verbatim.
 */
export const SAMA_COLLECTION: readonly SamaTrack[] = [
  // Group A: Songs Sama personally told Khaled she likes
  {
    id: 'fehemt-eineik',
    category: 'sama-favorites',
    titleAr: 'فهمت عينيك',
    titleEn: 'Fehemt Eineik',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896406/08.We_Fehemt_Einak_l3c0qq.mp3',
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: { from: '#5a1127', to: '#1b070e', accent: '#e5b887', glow: 'rgb(214 40 69 / 0.34)' },
  },
  {
    id: 'atahada-beek',
    category: 'sama-favorites',
    titleAr: 'اتحدى بيك',
    titleEn: 'Atahada Beek',
    audioUrl: null,
    artwork: { from: '#411020', to: '#14060b', accent: '#cbb082', glow: 'rgb(185 154 104 / 0.22)' },
  },
  {
    id: 'habib-enya',
    category: 'sama-favorites',
    titleAr: 'حبيب عنيا',
    titleEn: 'Habib Enya',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896183/7abbib_3nyaa_lllxlq.mp3',
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: { from: '#6e142a', to: '#1f070f', accent: '#f0cf99', glow: 'rgb(224 90 112 / 0.32)' },
  },
  {
    id: 'eftakartha',
    category: 'sama-favorites',
    titleAr: 'افتكرتها',
    titleEn: 'Eftakartha',
    audioUrl: null,
    artwork: { from: '#3b1121', to: '#14060b', accent: '#cbb082', glow: 'rgb(185 154 104 / 0.22)' },
  },
  {
    id: 'kol-youm-fi-omry',
    category: 'sama-favorites',
    titleAr: 'كل يوم في عمري',
    titleEn: 'Kol Youm Fi Omry',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795897127/Albumaty.Com.Elissa.Kol_Youm_Fi_Omry_fdl6up.mp3',
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: { from: '#4f122d', to: '#16060d', accent: '#e7c391', glow: 'rgb(196 72 110 / 0.34)' },
  },

  // Group B: Additional songs selected by Khaled for Sama
  {
    id: 'youm-matabelna',
    category: 'khaled-picks',
    titleAr: 'يوم ما اتقابلنا',
    titleEn: 'Youm Matabelna',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1775829905/Amr_Diab_Youm_Matabelna_wup2ik.wav',
    format: 'wav',
    mimeType: MIME_BY_FORMAT.wav,
    artwork: { from: '#4c2614', to: '#160907', accent: '#ecd29e', glow: 'rgb(220 164 92 / 0.34)' },
  },
  {
    id: 'helef-el-amar',
    category: 'khaled-picks',
    titleAr: 'حلف القمر',
    titleEn: 'Helef El Amar',
    artistAr: 'جورج وسوف',
    artistEn: 'George Wassouf',
    audioUrl:
      'https://res.cloudinary.com/djdktudjh/video/upload/v1775830024/%D8%AD%D9%84%D9%81_%D8%A7%D9%84%D9%82%D9%85%D8%B1-_%D8%AC%D9%88%D8%B1%D8%AC_%D9%88%D8%B3%D9%88%D9%81_gfdl1e.wav',
    format: 'wav',
    mimeType: MIME_BY_FORMAT.wav,
    artwork: { from: '#2f1930', to: '#0f0610', accent: '#dec59a', glow: 'rgb(176 130 170 / 0.32)' },
  },
  {
    id: 'khalik-maaya',
    category: 'khaled-picks',
    titleAr: 'خليك معايا',
    titleEn: 'Khalik Maaya',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1774620462/khalik-maaya_ngh3jm.m4a',
    format: 'm4a',
    mimeType: MIME_BY_FORMAT.m4a,
    artwork: { from: '#511924', to: '#17070c', accent: '#e8cb99', glow: 'rgb(214 90 105 / 0.3)' },
  },
  {
    id: 'we-ramany-el-shoa',
    category: 'khaled-picks',
    titleAr: 'ورماني الشوق',
    titleEn: 'We Ramany El Shoa',
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896981/02.We_Ramany_El_Shoa_geiqq9.mp3',
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: { from: '#40182b', to: '#14060d', accent: '#e4c28d', glow: 'rgb(198 114 142 / 0.3)' },
  },
];

export const SAMA_FAVORITES = SAMA_COLLECTION.filter((t) => t.category === 'sama-favorites');
export const KHALED_PICKS = SAMA_COLLECTION.filter((t) => t.category === 'khaled-picks');
