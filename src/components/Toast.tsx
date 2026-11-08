import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../app/context';

/** Polite live region for discoveries. Lives in #overlay-root so it shows above overlays too. */
export function Toast() {
  const { toast, dismissToast } = useApp();
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(dismissToast, 3600);
    return () => window.clearTimeout(id);
  }, [toast, dismissToast]);

  const host = document.getElementById('overlay-root');
  if (!host) return null;
  return createPortal(
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className="toast">
          <span className="toast-star" aria-hidden="true">✦</span>
          {toast.text}
        </div>
      )}
    </div>,
    host,
  );
}
