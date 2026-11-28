/** Tiny decoupled event channel so scenes can nudge the ambient canvas or quiet the synth drone. */
const BREEZE = 'trr:breeze';
const STOP_AMBIENT = 'trr:stop-ambient';

export function triggerBreeze(): void {
  window.dispatchEvent(new CustomEvent(BREEZE));
}

export function onBreeze(handler: () => void): () => void {
  window.addEventListener(BREEZE, handler);
  return () => window.removeEventListener(BREEZE, handler);
}

export function triggerStopAmbient(): void {
  window.dispatchEvent(new CustomEvent(STOP_AMBIENT));
}

export function onStopAmbient(handler: () => void): () => void {
  window.addEventListener(STOP_AMBIENT, handler);
  return () => window.removeEventListener(STOP_AMBIENT, handler);
}
