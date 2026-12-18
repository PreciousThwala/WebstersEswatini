import React from 'react';

export default function Cover({ p, className = '' }) {
  return (
    <div
      className={`cover ${p.coverUrl ? 'has-cover' : ''} ${className}`.trim()}
      style={{ background: `linear-gradient(145deg, ${p.accent || p.color || '#1d5a44'}, ${p.color || '#006738'})` }}
    >
      {p.coverUrl && (
        <img
          className="cover-photo"
          src={p.coverUrl}
          alt={`${p.title} cover`}
          loading="lazy"
        />
      )}
      {p.badge && <span className="cover-badge">{p.badge}</span>}
      {!p.coverUrl && (
        <div className="cover-art">
          <span className="cover-rule" />
          <strong>{p.title}</strong>
          <small>{p.author || 'Websters'}</small>
        </div>
      )}
    </div>
  );
}
