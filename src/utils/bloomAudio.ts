// Chapter II's soundtrack.
//
// The rose should open inside music, not silence, and every touch should answer
// with its own short sound. Both come from the songs already hosted for the room:
// Cloudinary trims a 1.4 second excerpt on the fly, so a touch plays a real
// moment from a real song without shipping another file.
//
// Rules this keeps:
//  - nothing starts before she touches the rose (browsers, and good manners)
//  - one sound at a time: a new touch fades out the previous excerpt instead of stacking
//  - a phone on silent stays silent, because these are <audio> elements
//  - no sound at all when the visitor asked for reduced motion (the scene decides)

import { SAMA_COLLECTION } from '../data/samaCollection';

/** The song the flower opens inside: slow and warm, long enough to cover the bloom. */
const MUSIC_ID = 'betmoun';

/** Short moments from different songs, so no two touches sound the same. */
const TAP_SOURCES: { id: string; from: number; to: number }[] = [
  { id: 'tamally-maak', from: 122, to: 123.4 },
  { id: 'kol-youm-fi-omry', from: 176, to: 177.4 },
  { id: 'halet-hob', from: 145, to: 146.4 },
  { id: 'zeidini-ishqan', from: 89, to: 90.4 },
  { id: 'saaloni-el-nas', from: 51, to: 52.4 },
  { id: 'baashaqak', from: 139, to: 140.4 },
  { id: 'a-thousand-years', from: 138, to: 139.4 },
];

const MUSIC_LEVEL = 0.38;
const TAP_LEVEL = 0.5;
const MIN_GAP_MS = 140;

function trackUrl(id: string): string | null {
  const track = SAMA_COLLECTION.find((item) => item.id === id);
  return track?.audioUrl ?? null;
}

function trimmed(url: string, from: number, to: number): string {
  return url.replace('/upload/', `/upload/so_${from},eo_${to}/`);
}

function fade(el: HTMLAudioElement, to: number, ms: number, done?: () => void): void {
  const from = el.volume;
  const started = performance.now();
  const step = () => {
    const p = Math.min(1, (performance.now() - started) / ms);
    el.volume = Math.max(0, Math.min(1, from + (to - from) * p));
    if (p < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

class BloomAudio {
  private music: HTMLAudioElement | null = null;
  private taps: (HTMLAudioElement | null)[] = [];
  private bag: number[] = [];
  private lastTapAt = 0;
  private host: HTMLElement | null = null;

  private mount(): HTMLElement {
    if (this.host && document.body.contains(this.host)) return this.host;
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;';
    document.body.appendChild(host);
    this.host = host;
    return host;
  }

  private ensureMusic(): HTMLAudioElement | null {
    if (this.music) return this.music;
    const src = trackUrl(MUSIC_ID);
    if (!src) return null;
    const el = new Audio(src);
    el.preload = 'auto';
    el.volume = 0;
    el.dataset.bloom = 'music';
    this.mount().appendChild(el);
    this.music = el;
    return el;
  }

  private ensureTaps(): (HTMLAudioElement | null)[] {
    if (this.taps.length) return this.taps;
    this.taps = TAP_SOURCES.map(({ id, from, to }) => {
      const src = trackUrl(id);
      if (!src) return null;
      const el = new Audio(trimmed(src, from, to));
      el.preload = 'auto';
      el.volume = TAP_LEVEL;
      el.dataset.bloom = 'tap';
      el.dataset.bloomId = id;
      this.mount().appendChild(el);
      return el;
    });
    return this.taps;
  }

  /** Called from a real gesture: start the song the flower opens inside. */
  start(): void {
    const el = this.ensureMusic();
    if (!el || !el.paused) return;
    el.volume = 0;
    const played = el.play();
    if (played && typeof played.then === 'function') {
      played.then(() => fade(el, MUSIC_LEVEL, 1800)).catch(() => undefined);
    }
  }

  /** Called on every touch: one short, different sound each time. */
  tap(): string | null {
    const now = performance.now();
    if (now - this.lastTapAt < MIN_GAP_MS) return null;
    this.lastTapAt = now;

    const elements = this.ensureTaps();
    const usable = elements
      .map((el, i) => ({ el, i }))
      .filter((entry): entry is { el: HTMLAudioElement; i: number } => entry.el !== null);
    if (!usable.length) return null;

    if (!this.bag.length) {
      this.bag = usable.map((entry) => entry.i);
      for (let i = this.bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }

    const index = this.bag.pop() as number;
    const chosen = elements[index];
    if (!chosen) return null;

    // One at a time: anything still ringing fades out before the new one starts.
    for (const entry of usable) {
      if (entry.el === chosen || entry.el.paused) continue;
      const other = entry.el;
      fade(other, 0, 90, () => {
        other.pause();
        other.currentTime = 0;
        other.volume = TAP_LEVEL;
      });
    }

    chosen.pause();
    chosen.currentTime = 0;
    chosen.volume = TAP_LEVEL;
    const played = chosen.play();
    if (played && typeof played.then === 'function') played.catch(() => undefined);

    // Small, honest trace of which sound played (also useful when testing).
    document.body.dataset.bloomTap = TAP_SOURCES[index].id;
    return TAP_SOURCES[index].id;
  }

  /** Quiet the room again: the chapter is closing or she moved on. */
  stop(): void {
    const el = this.music;
    if (!el || el.paused) return;
    fade(el, 0, 700, () => {
      el.pause();
      el.currentTime = 0;
    });
    for (const tapEl of this.taps) {
      if (tapEl && !tapEl.paused) tapEl.pause();
    }
  }
}

export const bloomAudio = new BloomAudio();
