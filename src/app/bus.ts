/** Tiny decoupled event channel so scenes can nudge the ambient canvas. */
const BREEZE = 'trr:breeze';

export function triggerBreeze(): void {
  window.dispatchEvent(new CustomEvent(BREEZE));
}

export function onBreeze(handler: () => void): () => void {
  window.addEventListener(BREEZE, handler);
  return () => window.removeEventListener(BREEZE, handler);
}
