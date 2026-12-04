/**
 * The song of the day.
 *
 * It is drawn from the room's own playlist (data/samaCollection.ts), so every day plays a real
 * track that a visitor with no accounts can hear, and the card and the listening room can never
 * drift apart. A Spotify link is offered next to it when the track exists there; it is never the player.
 */
import { SAMA_COLLECTION, isTrackPlayable } from './samaCollection';

export interface DailySong {
  /** The playlist track this day's song comes from. */
  trackId: string;
  titleAr: string;
  titleEn: string;
  artistAr: string;
  artistEn: string;
  /** Full-length audio hosted for this site. */
  audioUrl: string;
  /** Spotify track id, when the same song is on Spotify, for the "open in Spotify" link only. */
  spotifyId?: string;
}

/** Spotify ids for the few playlist tracks that exist there (link only, never the player). */
const SPOTIFY_BY_TRACK: Record<string, string> = {
  'fehemt-eineik': '7zuOKVHk51X4lGch5yxJSK',
  'kol-youm-fi-omry': '6ky79FQdfwsEiOVyUcPQRr',
  'youm-matabelna': '0wPBphPfMS99QsGjmbTSyL',
  'khalik-maaya': '4xjuBQBnXifS3554AAVtop',
};

export const DAILY_SONGS: readonly DailySong[] = SAMA_COLLECTION.filter(isTrackPlayable).map((track) => ({
  trackId: track.id,
  titleAr: track.titleAr,
  titleEn: track.titleEn,
  artistAr: track.artistAr ?? '',
  artistEn: track.artistEn ?? '',
  audioUrl: track.audioUrl,
  spotifyId: SPOTIFY_BY_TRACK[track.id],
}));

/** Steps through the playlist by calendar day, so tomorrow is always a different song. */
export function dailySong(day: number): DailySong {
  const total = DAILY_SONGS.length;
  const i = ((day % total) + total) % total;
  return DAILY_SONGS[i];
}

export function spotifyTrackUrl(id: string): string {
  return `https://open.spotify.com/track/${id}`;
}
