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

const ART = {
  wine: { from: '#5a1127', to: '#1b070e', accent: '#e5b887', glow: 'rgb(214 40 69 / 0.34)' },
  rose: { from: '#6e142a', to: '#1f070f', accent: '#f0cf99', glow: 'rgb(224 90 112 / 0.32)' },
  plum: { from: '#4f122d', to: '#16060d', accent: '#e7c391', glow: 'rgb(196 72 110 / 0.34)' },
  ember: { from: '#4c2614', to: '#160907', accent: '#ecd29e', glow: 'rgb(220 164 92 / 0.34)' },
  dusk: { from: '#2f1930', to: '#0f0610', accent: '#dec59a', glow: 'rgb(176 130 170 / 0.32)' },
  ruby: { from: '#511924', to: '#17070c', accent: '#e8cb99', glow: 'rgb(214 90 105 / 0.3)' },
  mauve: { from: '#40182b', to: '#14060d', accent: '#e4c28d', glow: 'rgb(198 114 142 / 0.3)' },
} as const;

const CDN = 'https://res.cloudinary.com/mjxygibp/video/upload';

/**
 * Sama's independent music sanctuary — completely separate from the Chapter One Spotify integration.
 * One ordered playlist: Amr Diab and Elissa first and largest, then a smaller set of well-known
 * romantic Arabic songs, then a few foreign ones that fit the room. The song of the day is drawn
 * from this same list (see data/dailySongs.ts), so every day plays a track that is really here.
 *
 * Every file below is hosted on the room's own Cloudinary account (cloud "mjxygibp") and plays
 * natively for a visitor with no account. To add or update a song: edit this array only.
 */
export const SAMA_COLLECTION: readonly SamaTrack[] = [
  // Amr Diab — the largest group
  {
    id: 'fehemt-eineik',
    category: 'sama-favorites',
    titleAr: 'وفهمت عنيك',
    titleEn: 'We Fehemt Einak',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420843/itjuhljyrnlkdpiovcd0.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.wine,
  },
  {
    id: 'tamally-maak',
    category: 'sama-favorites',
    titleAr: 'تملي معاك',
    titleEn: 'Tamally Maak',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420845/msaq3mdo1pkd0gql0r4i.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.rose,
  },
  {
    id: 'khalik-maaya',
    category: 'sama-favorites',
    titleAr: 'خليك معايا',
    titleEn: 'Khalik Maaya',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420847/n8kdbgjpimyfia0ewzah.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.plum,
  },
  {
    id: 'we-ramany-el-shoa',
    category: 'sama-favorites',
    titleAr: 'ورماني الشوق',
    titleEn: 'We Ramany El Shoa',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420849/fhz94sokxesk6cp5rj0f.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.mauve,
  },
  {
    id: 'youm-matabelna',
    category: 'sama-favorites',
    titleAr: 'يوم ما اتقابلنا',
    titleEn: 'Youm Matabelna',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420850/etogrg3dfkghoqfr2vrf.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ember,
  },
  {
    id: 'nour-el-ain',
    category: 'sama-favorites',
    titleAr: 'نور العين',
    titleEn: 'Nour El Ain',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420852/zbycbuw7sp3rsyev6llc.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.wine,
  },
  {
    id: 'habiby-ya-nour-el-ain',
    category: 'sama-favorites',
    titleAr: 'حبيبي يانور العين',
    titleEn: 'Habiby Ya Nour El Ain',
    artistAr: 'عمرو دياب',
    artistEn: 'Amr Diab',
    audioUrl: `${CDN}/v1796420872/e7bxangj2xknvxybfcgc.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ruby,
  },

  // Elissa
  {
    id: 'kol-youm-fi-omry',
    category: 'sama-favorites',
    titleAr: 'كل يوم في عمري',
    titleEn: 'Kol Youm Fi Omry',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420860/acoqkfgn4fej7bwyyeqg.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.plum,
  },
  {
    id: 'betmoun',
    category: 'sama-favorites',
    titleAr: 'بتمون',
    titleEn: 'Betmoun',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420862/ajrs8rkrby2zr34lcolp.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.rose,
  },
  {
    id: 'asaad-wahda',
    category: 'sama-favorites',
    titleAr: 'أسعد واحدة',
    titleEn: 'Asaad Wahda',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420864/dbzxw1bcitxkzr9uza8c.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.wine,
  },
  {
    id: 'halet-hob',
    category: 'sama-favorites',
    titleAr: 'حالة حب',
    titleEn: 'Halet Hob',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420866/jxfm0vb2zeeoudyc8ehi.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ruby,
  },
  {
    id: 'zaalan',
    category: 'sama-favorites',
    titleAr: 'زعلان',
    titleEn: 'Zaalan',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420867/kzg4cawojm79etfknono.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.dusk,
  },
  {
    id: 'eftakart',
    category: 'sama-favorites',
    titleAr: 'افتكرت',
    titleEn: 'Eftakart',
    artistAr: 'إليسا',
    artistEn: 'Elissa',
    audioUrl: `${CDN}/v1796420870/urwmhkcq8nfuws6wjcut.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.mauve,
  },
  {
    id: 'habib-enya',
    category: 'sama-favorites',
    titleAr: 'حبيب عنيا',
    titleEn: 'Habib Enya',
    artistAr: 'من مفضلات سما',
    artistEn: "From Sama's favorites",
    // Kept exactly as it was: the room's original hosted file, still served and still playing.
    audioUrl: 'https://res.cloudinary.com/djdktudjh/video/upload/v1795896183/7abbib_3nyaa_lllxlq.mp3',
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.rose,
  },

  // A smaller set of well-known romantic Arabic songs
  {
    id: 'zeidini-ishqan',
    category: 'khaled-picks',
    titleAr: 'زيديني عشقا',
    titleEn: 'Zeidini Ishqan',
    artistAr: 'كاظم الساهر',
    artistEn: 'Kadim Al Sahir',
    audioUrl: `${CDN}/v1796420854/xz8rlyde94hmw91pxdhw.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ember,
  },
  {
    id: 'helef-el-amar',
    category: 'khaled-picks',
    titleAr: 'حلف القمر',
    titleEn: 'Helef El Amar',
    artistAr: 'جورج وسوف',
    artistEn: 'George Wassouf',
    audioUrl: `${CDN}/v1796420855/bfuxiabe1bfi5r8xxsz6.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.dusk,
  },
  {
    id: 'saaloni-el-nas',
    category: 'khaled-picks',
    titleAr: 'سألوني الناس',
    titleEn: 'Saaloni El Nas',
    artistAr: 'فيروز',
    artistEn: 'Fairuz',
    audioUrl: `${CDN}/v1796420857/txkn4k1d4wvbky0pkzzs.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.plum,
  },
  {
    id: 'baashaqak',
    category: 'khaled-picks',
    titleAr: 'بعشقك',
    titleEn: 'Baashaqak',
    artistAr: 'راغب علامة',
    artistEn: 'Ragheb Alama',
    audioUrl: `${CDN}/v1796420859/midfbwln7ymhk0deyu2m.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.wine,
  },

  // A few foreign ones that fit the room
  {
    id: 'perfect',
    category: 'khaled-picks',
    titleAr: 'Perfect',
    titleEn: 'Perfect',
    artistAr: 'إد شيران',
    artistEn: 'Ed Sheeran',
    audioUrl: `${CDN}/v1796420874/qc1xzwhglbztpthafoxf.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.rose,
  },
  {
    id: 'all-of-me',
    category: 'khaled-picks',
    titleAr: 'All of Me',
    titleEn: 'All of Me',
    artistAr: 'جون لجند',
    artistEn: 'John Legend',
    audioUrl: `${CDN}/v1796420875/bwcggeltszjkivvntyfi.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ruby,
  },
  {
    id: 'a-thousand-years',
    category: 'khaled-picks',
    titleAr: 'A Thousand Years',
    titleEn: 'A Thousand Years',
    artistAr: 'كريستينا بيري',
    artistEn: 'Christina Perri',
    audioUrl: `${CDN}/v1796420877/u5p5udeiauhe2rb4pb3p.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.ember,
  },
  {
    id: 'cant-help-falling-in-love',
    category: 'khaled-picks',
    titleAr: "Can't Help Falling in Love",
    titleEn: "Can't Help Falling in Love",
    artistAr: 'إلفيس بريسلي',
    artistEn: 'Elvis Presley',
    audioUrl: `${CDN}/v1796420878/xiyaauiklct8tqbxd6ac.mp3`,
    format: 'mp3',
    mimeType: MIME_BY_FORMAT.mp3,
    artwork: ART.dusk,
  },
];

export const SAMA_FAVORITES = SAMA_COLLECTION.filter((t) => t.category === 'sama-favorites');
export const KHALED_PICKS = SAMA_COLLECTION.filter((t) => t.category === 'khaled-picks');
