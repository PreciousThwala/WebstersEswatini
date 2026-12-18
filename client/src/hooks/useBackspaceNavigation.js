import { useEffect } from 'react';

function isEditableElement(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function navigateBackSafely(fallback = '/') {
  let sameOriginReferrer = false;
  try {
    sameOriginReferrer = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
  } catch {
    sameOriginReferrer = false;
  }
  const historyIndex = window.history.state?.idx;
  const hasRouterHistory = Number.isInteger(historyIndex) && historyIndex > 0;
  if (window.history.length > 1 && (sameOriginReferrer || hasRouterHistory || window.location.hash)) {
    window.history.back();
    return;
  }
  if (window.location.pathname !== '/' && window.location.pathname !== '') {
    window.location.assign(fallback);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useBackspaceNavigation({ onEscapeOverlay, fallback = '/' } = {}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Backspace') return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (isEditableElement(event.target)) return;

      event.preventDefault();
      if (onEscapeOverlay && onEscapeOverlay()) {
        return;
      }
      navigateBackSafely(fallback);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEscapeOverlay, fallback]);
}
