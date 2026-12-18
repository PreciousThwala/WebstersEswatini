export default function BackButton({ fallback = '/', className = '', onBack, onBeforeNavigate }) {
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (onBeforeNavigate && !onBeforeNavigate()) return;

    let sameOriginReferrer = false;
    try {
      sameOriginReferrer = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
    } catch {
      sameOriginReferrer = false;
    }
    const historyIndex = window.history.state?.idx;
    const hasRouterHistory = Number.isInteger(historyIndex) && historyIndex > 0;
    if (window.history.length > 1 && (sameOriginReferrer || hasRouterHistory)) {
      window.history.back();
      return;
    }

    const fallbackUrl = new URL(fallback, window.location.origin);
    window.location.assign(fallbackUrl.origin === window.location.origin
      ? `${fallbackUrl.pathname}${fallbackUrl.search}${fallbackUrl.hash}`
      : '/');
  };

  return <button type="button" className={`page-back-button ${className}`.trim()} onClick={handleBack}><span aria-hidden="true">←</span> Back</button>;
}
