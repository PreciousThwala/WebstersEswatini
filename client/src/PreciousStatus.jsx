import React from 'react';
import { getStatusConfig } from './statusConfig.js';
import PreciousIllustration from './PreciousIllustration.jsx';
import './precious-status.css';
import './precious-illustration.css';

export default function PreciousStatus({ status, type, message, title, onRetry, onDismiss, compact = false }) {
  const value = typeof status === 'string' ? { type: status } : status || {};
  const statusType = type || value.type || 'information';
  const config = getStatusConfig(statusType);
  const displayMessage = message || value.message || config.message;
  const retry = onRetry || value.retry;
  const dismiss = onDismiss || value.dismiss;

  return (
    <section
      className={`precious-status precious-status-${statusType}${compact ? ' precious-status-compact' : ''}`}
      role={config.live === 'assertive' ? 'alert' : 'status'}
      aria-live={config.live}
      aria-atomic="true"
    >
      <div className="precious-status-art">
        <PreciousIllustration pose={config.pose} icon={config.icon} />
      </div>
      <div className="precious-status-copy">
        <span className="precious-status-label">WEBSTERS · PRECIOUS</span>
        <h3>{title || value.title || config.title}</h3>
        <p>{displayMessage}</p>
        {(retry || dismiss) && (
          <div className="precious-status-actions">
            {retry && <button type="button" className="precious-status-action" onClick={retry}>{value.actionLabel || config.actionLabel || 'Try again'}</button>}
            {!retry && dismiss && <button type="button" className="precious-status-action precious-status-secondary" onClick={dismiss}>{value.actionLabel || config.actionLabel || 'Got it'}</button>}
          </div>
        )}
      </div>
    </section>
  );
}
