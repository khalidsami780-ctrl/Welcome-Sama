import { useEffect, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { isTopOverlay, overlayCount, registerOverlay } from '../app/overlayStore';

export type OverlayVariant = 'screen' | 'sheet' | 'card';

interface OverlayProps {
  onClose: () => void;
  label: string;
  variant?: OverlayVariant;
  children: ReactNode;
  className?: string;
  /** Element that should get focus first. Defaults to the first focusable element. */
  initialFocus?: RefObject<HTMLElement | null>;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * The one way anything covers the app.
 *
 *  - Rendered through a portal into #overlay-root, a sibling of the app shell, so it
 *    is never stacked inside (or clipped by) the scene it covers.
 *  - Registers itself so the shell becomes `inert` + hidden while it is open: nothing
 *    behind it can be focused, clicked, scrolled or read by a screen reader.
 *  - `screen` is fully opaque and sized with 100dvh; it never shows the previous scene.
 *  - Traps focus, closes on Escape (topmost only), restores focus to the opener.
 */
export function Overlay({ onClose, label, variant = 'screen', children, className = '', initialFocus }: OverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const { id, unregister } = registerOverlay(variant === 'screen');
    document.documentElement.classList.add('is-locked');

    const root = rootRef.current;
    const focusables = () => (root ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)) : []);
    const first = initialFocus?.current ?? focusables()[0] ?? root;
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (!isTopOverlay(id)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !root) return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === firstEl || !root.contains(active))) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && (active === lastEl || !root.contains(active))) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);

    return () => {
      document.removeEventListener('keydown', onKey, true);
      unregister();
      // Another overlay may still be open; only release the lock when none is left.
      if (overlayCount() === 0) document.documentElement.classList.remove('is-locked');
      // The opener may itself have unmounted (e.g. a menu row), so fall back to the main region.
      const target = opener && document.contains(opener) && opener !== document.body ? opener : document.getElementById('main');
      target?.focus({ preventScroll: true });
    };
  }, [variant, initialFocus]);

  const host = document.getElementById('overlay-root');
  if (!host) return null;

  return createPortal(
    <div
      ref={rootRef}
      className={`overlay overlay-${variant} ${className}`}
      data-overlay
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
    >
      {variant !== 'screen' && <div className="overlay-scrim" onClick={onClose} aria-hidden="true" />}
      {children}
    </div>,
    host,
  );
}
