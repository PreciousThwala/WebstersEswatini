import React, { useEffect, useState } from 'react';
import { BRAND } from '../config/siteConfig.js';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';

export default function OpeningSequence({ onComplete }) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.sessionStorage.getItem('websters-intro-seen') === '1') return 'done';
    return 'entering';
  });

  useEffect(() => {
    if (reduced || phase === 'done') {
      if (typeof window !== 'undefined') window.sessionStorage.setItem('websters-intro-seen', '1');
      onComplete?.();
      return undefined;
    }

    const t1 = setTimeout(() => setPhase('progress'), 180);
    const t2 = setTimeout(() => setPhase('exiting'), 1350);
    const t3 = setTimeout(() => {
      window.sessionStorage.setItem('websters-intro-seen', '1');
      setPhase('done');
      onComplete?.();
    }, 1850);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [reduced]);

  const dismiss = () => {
    if (typeof window !== 'undefined') window.sessionStorage.setItem('websters-intro-seen', '1');
    setPhase('done');
    onComplete?.();
  };

  if (phase === 'done') return null;

  return (
    <div
      className={`opening-curtain opening-${phase}`}
      role="status"
      aria-label="Welcome to Websters Eswatini"
      onClick={dismiss}
    >
      <div className="opening-pages" aria-hidden="true">
        <span className="opening-page p1" />
        <span className="opening-page p2" />
        <span className="opening-page p3" />
      </div>
      <div className="opening-inner">
        <div className="opening-logo-wrap">
          <img src="/websters-logo.png" alt="Websters" className="opening-logo" />
        </div>
        <p className="opening-slogan">{BRAND.slogan}</p>
        <div className="opening-progress" aria-hidden="true">
          <span className="opening-progress-bar" />
        </div>
      </div>
      <button type="button" className="opening-skip" onClick={dismiss}>
        Enter →
      </button>
    </div>
  );
}
