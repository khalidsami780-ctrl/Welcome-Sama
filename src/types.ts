export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Language = 'en' | 'ar';
export type Mood = 'velvet' | 'golden' | 'midnight';
export type ExperienceId = 'music' | 'samaMood' | 'hearts' | 'bouquet' | 'petals' | 'daily' | 'game';
export type DiscoveryId = 'dew' | 'ladybug' | 'seventh' | 'sayed' | 'knock' | 'vinyl';
export type RoseTint = 'crimson' | 'burgundy' | 'rose' | 'gold' | 'ivory';

export interface RoseData {
  id: string;
  nameEn: string;
  nameAr: string;
  verseEn: string;
  verseAr: string;
  traitEn: string;
  traitAr: string;
  scentEn: string;
  scentAr: string;
  tint: RoseTint;
  /** position inside the garden stage, in percent */
  x: number;
  y: number;
  /** relative size, 1 = base */
  scale: number;
}
