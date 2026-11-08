import { useSyncExternalStore } from 'react';

/**
 * Tracks which overlays (screens, sheets, cards) are mounted.
 * The app shell uses it to become `inert` (no focus, no pointer, no
 * screen-reader access) so nothing behind an overlay can leak through.
 */
export interface OverlayEntry {
  id: number;
  opaque: boolean;
}

let entries: OverlayEntry[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  entries = [...entries];
  listeners.forEach((l) => l());
}

export function registerOverlay(opaque: boolean): { id: number; unregister: () => void } {
  const id = nextId++;
  entries.push({ id, opaque });
  emit();
  return {
    id,
    unregister: () => {
      entries = entries.filter((e) => e.id !== id);
      emit();
    },
  };
}

export function overlayCount(): number {
  return entries.length;
}

export function isTopOverlay(id: number): boolean {
  return entries.length > 0 && entries[entries.length - 1].id === id;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const getSnapshot = () => entries;

export function useOverlays(): OverlayEntry[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
