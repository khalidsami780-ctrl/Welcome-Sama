import type { SceneId } from '../types';

export const SCENE_IDS: SceneId[] = [1, 2, 3, 4, 5, 6, 7];
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const FIRST_CHAPTER_TWO_SCENE: SceneId = 6;
export const LAST_SCENE: SceneId = 7;
export const chapterOf = (s: SceneId): 1 | 2 => (s >= FIRST_CHAPTER_TWO_SCENE ? 2 : 1);
